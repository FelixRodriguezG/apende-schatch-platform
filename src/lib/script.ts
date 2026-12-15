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
 * Words of a block, as read aloud: inputs by value, icons by name, empty
 * hexagon slots as "…" and a slot holding a yes/no block as that block's words.
 */
export function blockText(block: Pick<ScriptBlock, 'parts' | 'condition'>): string {
  let condition = block.condition;
  return block.parts
    .map((part) => {
      if (typeof part === 'string') return part;
      if ('input' in part) return part.input;
      if ('icon' in part) return part.name;
      if (condition) {
        const words = blockText(condition);
        condition = undefined;
        return words;
      }
      return part.hex || '…';
    })
    .join(' ');
}

/** Blocks of a script top to bottom, including the ones inside C-blocks. */
export function flattenScript(nodes: ScriptNode[]): ScriptBlock[] {
  return nodes.flatMap((node) => [node.block, ...flattenScript(node.children), ...flattenScript(node.otherwise ?? [])]);
}
