/**
 * Estructuras (/estructuras/, artboard design/estructuras/01-escalera-recetas):
 * how the example scripts are built and which rungs of the ladder are learned.
 * No curriculum data is imported here, so the page script stays small.
 */
import type { ScriptBlock } from '../data/lessons.ts';
import { lessonStars, type Progress } from './progress.ts';
import { scriptAt, type ScriptNode } from './script.ts';

export type StructureState = 'learned' | 'next' | 'locked';

interface StructureLike { id: string; lessons: string[] }

/** An example script (guide block format, with `inside`) as drawn nodes. */
export function exampleScript(blocks: ScriptBlock[]): ScriptNode[] {
  return scriptAt([{ add: blocks }], 0);
}

/** Every block of a script, top to bottom: yes/no blocks in slots and «si no» arms included. */
export function scriptBlocks(nodes: ScriptNode[]): ScriptBlock[] {
  return nodes.flatMap((node) => [
    node.block,
    ...(node.block.condition ? [node.block.condition] : []),
    ...scriptBlocks(node.children),
    ...scriptBlocks(node.otherwise ?? []),
  ]);
}

/** A structure is learned when any of the lessons that use it has at least one star. */
export function isStructureLearned(lessonIds: readonly string[], progress: Progress): boolean {
  return lessonIds.some((id) => lessonStars(progress, id) > 0);
}

export interface LadderState {
  states: Record<string, StructureState>;
  learned: number;
  /** First rung, easy to hard, that is not learned yet. */
  nextId: string | null;
}

/** Learned rungs, the next one to learn (the first not learned) and the locked rest. */
export function structureStates(structures: StructureLike[], progress: Progress): LadderState {
  const learned = structures.filter((s) => isStructureLearned(s.lessons, progress));
  const nextId = structures.find((s) => !learned.includes(s))?.id ?? null;
  const states: Record<string, StructureState> = {};
  for (const s of structures) states[s.id] = learned.includes(s) ? 'learned' : s.id === nextId ? 'next' : 'locked';
  return { states, learned: learned.length, nextId };
}

/** The state tag: "✓ Aprendida", "👉 La siguiente" ("👉 Empieza aquí" before learning any) or "🔒 Aún no". */
export function stateLabel(state: StructureState, anyLearned: boolean): string {
  if (state === 'learned') return '✓ Aprendida';
  if (state === 'next') return anyLearned ? '👉 La siguiente' : '👉 Empieza aquí';
  return '🔒 Aún no';
}

/** Why a structure is not learned yet: the first lesson that uses it. */
export function whereText(lesson: { title: string; pathTitle: string }): string {
  return `La aprenderás en «${lesson.title}» (${lesson.pathTitle}).`;
}

/** Recipe shown first: the one in the URL hash, else the last learned one, else the first rung. */
export function startStructureId(hash: string, structures: StructureLike[], progress: Progress): string {
  let wanted = hash.replace(/^#/, '');
  try {
    wanted = decodeURIComponent(wanted);
  } catch {
    // Malformed %-escapes: compare the hash as it is.
  }
  if (structures.some((s) => s.id === wanted)) return wanted;
  const learned = structures.filter((s) => isStructureLearned(s.lessons, progress));
  return (learned[learned.length - 1] ?? structures[0]).id;
}
