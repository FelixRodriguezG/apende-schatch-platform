import type { ScriptBlock } from '../data/lessons.ts';

/** A drawn block and, for C-blocks, the blocks inside its mouth. */
export interface ScriptNode {
  block: ScriptBlock;
  children: ScriptNode[];
  /** Blocks in the «si no» mouth of a «si … si no»; only present when it has some. */
  otherwise?: ScriptNode[];
}

/**
 * The script as it looks after a step: every block added up to that step
 * (inclusive), in order. Blocks with `inside` go into that C-block's mouth
 * (into the «si no» mouth with `branch: 'else'`).
 */
export function scriptAt(steps: { add: ScriptBlock[] }[], stepIndex: number): ScriptNode[] {
  const top: ScriptNode[] = [];
  const byId = new Map<string, ScriptNode>();
  for (const step of steps.slice(0, stepIndex + 1)) {
    for (const block of step.add) {
      const node: ScriptNode = { block, children: [] };
      byId.set(block.id, node);
      const parent = block.inside ? byId.get(block.inside) : undefined;
      if (parent && block.branch === 'else') (parent.otherwise ??= []).push(node);
      else (parent ? parent.children : top).push(node);
    }
  }
  return top;
}

/**
 * Index of the hexagon slot the block's `condition` fills: the first hexagon
 * slot that holds no block of its own (-1 without a condition or a free slot).
 */
export function conditionSlot(block: Pick<ScriptBlock, 'parts' | 'condition'>): number {
  if (!block.condition) return -1;
  return block.parts.findIndex((part) => typeof part === 'object' && 'hex' in part && !part.block);
}

/**
 * Words of a block, as read aloud: inputs by value, icons by name, empty
 * hexagon slots as "…" and a slot holding a block (a round block in an input,
 * a yes/no block in a hexagon, or the `condition`) as that block's words.
 */
export function blockText(block: Pick<ScriptBlock, 'parts' | 'condition'>): string {
  const at = conditionSlot(block);
  return block.parts
    .map((part, i) => {
      if (typeof part === 'string') return part;
      if ('icon' in part) return part.name;
      if (part.block) return blockText(part.block);
      if ('input' in part) return part.input;
      if (i === at) return blockText(block.condition!);
      return part.hex || '…';
    })
    .join(' ');
}

/**
 * Blocks sitting in a block's slots, left to right, each followed by the
 * blocks in its own slots: round blocks in inputs, yes/no blocks in hexagons
 * and the `condition`.
 */
export function slotBlocks(block: Pick<ScriptBlock, 'parts' | 'condition'>): ScriptBlock[] {
  const at = conditionSlot(block);
  return block.parts.flatMap((part, i) => {
    if (typeof part !== 'object' || 'icon' in part) return [];
    const inner = part.block ?? (i === at ? block.condition : undefined);
    return inner ? [inner, ...slotBlocks(inner)] : [];
  });
}

/** Blocks held in a block's input and hexagon slots (`block`), nested ones too; not the `condition`. */
function heldBlocks(block: ScriptBlock): ScriptBlock[] {
  return block.parts.flatMap((part) =>
    typeof part === 'object' && !('icon' in part) && part.block ? [part.block, ...heldBlocks(part.block)] : []);
}

/**
 * Blocks of a script top to bottom, including the ones inside C-blocks and
 * the ones held in slots (right after their block). A `condition` stays out.
 */
export function flattenScript(nodes: ScriptNode[]): ScriptBlock[] {
  return nodes.flatMap((node) => [
    node.block, ...heldBlocks(node.block), ...flattenScript(node.children), ...flattenScript(node.otherwise ?? []),
  ]);
}
