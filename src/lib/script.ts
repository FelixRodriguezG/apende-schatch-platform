import type { ScriptBlock } from '../data/lessons.ts';

/** A drawn block and, for C-blocks, the blocks inside its mouth. */
export interface ScriptNode {
  block: ScriptBlock;
  children: ScriptNode[];
}

/**
 * The script as it looks after a step: every block added up to that step
 * (inclusive), in order. Blocks with `inside` go into that C-block's mouth.
 */
export function scriptAt(steps: { add: ScriptBlock[] }[], stepIndex: number): ScriptNode[] {
  const top: ScriptNode[] = [];
  const byId = new Map<string, ScriptNode>();
  for (const step of steps.slice(0, stepIndex + 1)) {
    for (const block of step.add) {
      const node: ScriptNode = { block, children: [] };
      byId.set(block.id, node);
      const parent = block.inside ? byId.get(block.inside) : undefined;
      (parent ? parent.children : top).push(node);
    }
  }
  return top;
}

/** Words of a block, as read aloud: inputs by value, icons by name, empty hexagon slots as "…". */
export function blockText(block: Pick<ScriptBlock, 'parts'>): string {
  return block.parts
    .map((part) =>
      typeof part === 'string' ? part
      : 'input' in part ? part.input
      : 'hex' in part ? part.hex || '…'
      : part.name)
    .join(' ');
}

/** Blocks of a script top to bottom, including the ones inside C-blocks. */
export function flattenScript(nodes: ScriptNode[]): ScriptBlock[] {
  return nodes.flatMap((node) => [node.block, ...flattenScript(node.children)]);
}
