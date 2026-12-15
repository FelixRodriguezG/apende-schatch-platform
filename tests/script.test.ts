import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockText, flattenScript, scriptAt } from '../src/lib/script.ts';
import type { ScriptBlock } from '../src/data/lessons.ts';

const flag: ScriptBlock = {
  id: 'flag', shape: 'hat', category: 'events',
  parts: ['al hacer clic en', { icon: '🏁', name: 'bandera verde' }],
};
const repeat: ScriptBlock = { id: 'repeat', shape: 'c-block', category: 'control', parts: ['repetir', { input: '10' }] };
const costume: ScriptBlock = { id: 'costume', shape: 'stack', category: 'looks', parts: ['siguiente disfraz'], inside: 'repeat' };
const wait: ScriptBlock = {
  id: 'wait', shape: 'stack', category: 'control', parts: ['esperar', { input: '0.5' }, 'segundos'], inside: 'repeat',
};
const steps = [{ add: [flag] }, { add: [repeat] }, { add: [costume] }, { add: [wait] }, { add: [] }];

const ids = (nodes: ReturnType<typeof scriptAt>): unknown =>
  nodes.map((n) => (n.children.length ? [n.block.id, ids(n.children)] : n.block.id));

test('scriptAt shows only the blocks added up to that step', () => {
  assert.deepEqual(ids(scriptAt(steps, 0)), ['flag']);
  assert.deepEqual(ids(scriptAt(steps, 1)), ['flag', 'repeat']);
  assert.equal(scriptAt(steps, 1)[1].children.length, 0);
});

test('scriptAt puts blocks inside their C-block, in the order they were added', () => {
  assert.deepEqual(ids(scriptAt(steps, 3)), ['flag', ['repeat', ['costume', 'wait']]]);
  assert.deepEqual(ids(scriptAt(steps, 4)), ids(scriptAt(steps, 3)));
});

test('blockText reads inputs and icon names as words', () => {
  assert.equal(blockText(flag), 'al hacer clic en bandera verde');
  assert.equal(blockText(wait), 'esperar 0.5 segundos');
});

test('flattenScript lists blocks top to bottom, inner blocks included', () => {
  assert.deepEqual(flattenScript(scriptAt(steps, 3)).map((b) => b.id), ['flag', 'repeat', 'costume', 'wait']);
});
