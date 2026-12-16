/**
 * Block review cards (/fichas/): which lesson first teaches each block,
 * which cards are learned, and the "¡Me lo sé!" marks kept in the browser.
 */
import type { BlockCategory, BlockPart, BlockShape, Lesson } from '../data/lessons.ts';
import type { BlockCard } from '../data/blocks.ts';
import { lessonOrder } from './curriculum.ts';
import { lessonStars, type Progress } from './progress.ts';
import { blockText } from './script.ts';

/** localStorage key of the "¡Me lo sé!" marks: a JSON list of card ids. */
export const KNOWN_KEY = 'aprende-scratch:known';

/** The lesson that first teaches a block. */
export interface CardLesson {
  id: string;
  number: number;
  title: string;
  pathTitle: string;
}

export interface ResolvedCard extends BlockCard {
  lesson: CardLesson;
}

interface PathLike { title: string; level: number; lessons: Lesson[] }

/** Cards that a lesson block label is (the catalog keeps it at exactly one). */
export function cardsForLabel(cards: BlockCard[], label: string): BlockCard[] {
  return cards.filter((card) => card.labels.includes(label));
}

/**
 * Colour swatches, as in «¿tocando el color 🟦?»: the colour is picked in the
 * editor like any other value, so it is an input, not part of the block.
 */
const colourSwatches = new Set(['🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '🟫', '⬛', '⬜']);

/**
 * Blocks whose words are a name the child chooses, like an input value: a
 * variable's round block («velocidad y», «vidas») and a call to one of his
 * own blocks («aletear», «siguiente nivel»).
 */
const namedByChild = (shape: BlockShape, category?: BlockCategory) =>
  (category === 'variables' && shape === 'reporter') || (category === 'myblocks' && shape === 'stack');

/**
 * A drawn block without its input values: its shape, words, icons and slots.
 * A slot holding a block counts as that slot (an input or a hexagon).
 */
function blockSkeleton(shape: BlockShape, parts: BlockPart[], category?: BlockCategory): string {
  if (namedByChild(shape, category)) return `${category}|${shape}|name`;
  const piece = (part: BlockPart) =>
    typeof part === 'string' ? `w:${part}`
    : 'input' in part ? 'input'
    : 'hex' in part ? 'hex'
    : colourSwatches.has(part.icon) ? 'input'
    : `icon:${part.icon}`;
  return [shape, ...parts.map(piece)].join('|');
}

/**
 * Cards that a drawn guide block is: same shape, words and icons; the
 * numbers and menu choices typed in its inputs (or the blocks sitting in its
 * slots) may differ, and so may the name of a variable block or a my-block call.
 */
export function cardsForBlock(
  cards: BlockCard[],
  block: { shape: BlockShape; parts: BlockPart[]; category?: BlockCategory },
): BlockCard[] {
  const wanted = blockSkeleton(block.shape, block.parts, block.category);
  return cards.filter((card) => blockSkeleton(card.shape, card.parts, card.category) === wanted);
}

/**
 * Adds to every card the lesson that first teaches it: the earliest lesson,
 * in learning order, that uses one of its labels. Throws for a card no
 * lesson teaches, so a stale catalog fails the build.
 */
export function resolveCards(cards: BlockCard[], paths: PathLike[]): ResolvedCard[] {
  const ordered = [...paths].sort((a, b) => a.level - b.level);
  const lessons = lessonOrder(ordered);
  return cards.map((card) => {
    const lesson = lessons.find((l) => l.blocks.some((b) => card.labels.includes(b.label)));
    if (!lesson) throw new Error(`Block card ${card.id} is not taught by any lesson`);
    const path = ordered.find((p) => p.lessons.includes(lesson))!;
    return { ...card, lesson: { id: lesson.id, number: lesson.number, title: lesson.title, pathTitle: path.title } };
  });
}

/** Words of the drawn block, as read aloud (without the ▾ of dropdowns). */
export function cardName(card: Pick<BlockCard, 'parts'>): string {
  return blockText(card).replace(/\s*▾/g, '').replace(/\s+/g, ' ').trim();
}

/** What the Scratch Cat says for a card, learned or still a surprise. */
export function speakText(card: ResolvedCard, learned: boolean): string {
  const where = `la lección ${card.lesson.number}, ${card.lesson.title}.`;
  return `Bloque «${cardName(card)}». ` +
    (learned ? `${card.does} Lo aprendiste en ${where}` : `Es una sorpresa: lo aprenderás en ${where}`);
}

/** A block is learned when the lesson that first teaches it has at least one star. */
export function isLearned(lessonId: string, progress: Progress): boolean {
  return lessonStars(progress, lessonId) > 0;
}

/**
 * Reads the stored "¡Me lo sé!" marks. Anything missing or malformed counts
 * as none; unknown ids and repeats are dropped; ids come in catalog order.
 */
export function parseKnown(raw: string | null, validIds: readonly string[]): string[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return validIds.filter((id) => data.includes(id));
  } catch {
    return [];
  }
}

/** Marks or unmarks a card as known. Unknown ids change nothing; returns a new list. */
export function toggleKnown(known: readonly string[], id: string, validIds: readonly string[]): string[] {
  const current = validIds.filter((valid) => known.includes(valid));
  if (!validIds.includes(id)) return current;
  return current.includes(id) ? current.filter((k) => k !== id) : validIds.filter((v) => v === id || current.includes(v));
}

export interface AlbumCounts { total: number; learned: number; known: number }

/** Cards in the album, learned ones, and learned ones marked "¡Me lo sé!". */
export function albumCounts(
  cards: { id: string; lessonId: string }[],
  progress: Progress,
  known: readonly string[],
): AlbumCounts {
  const learned = cards.filter((card) => isLearned(card.lessonId, progress));
  return { total: cards.length, learned: learned.length, known: learned.filter((c) => known.includes(c.id)).length };
}

/** The album counter: "📘 Tienes 5 de 46 fichas", "⭐ 2 me las sé". */
export function countLabels({ total, learned, known }: AlbumCounts): [string, string] {
  return [`📘 Tienes ${learned} de ${total} fichas`, `⭐ ${known} ${known === 1 ? 'me la sé' : 'me las sé'}`];
}

export interface AlbumFilter {
  /** A Scratch category, or 'all'. */
  category: BlockCategory | 'all' | string;
  /** "Solo las que me sé": learned cards marked "¡Me lo sé!". */
  knownOnly: boolean;
}

/** Whether a card shows with the current color filter and "Solo las que me sé". */
export function cardVisible(
  card: { category: string; learned: boolean; known: boolean },
  filter: AlbumFilter,
): boolean {
  if (filter.category !== 'all' && card.category !== filter.category) return false;
  return !filter.knownOnly || (card.learned && card.known);
}
