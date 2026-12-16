import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockText, flattenScript, scriptAt, slotBlocks } from '../src/lib/script.ts';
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

/* Nested slots (L52): a round block in an input, yes/no blocks in both hexagons of «… y …». */
const randomX: ScriptBlock = {
  id: 'random', shape: 'reporter', category: 'operators', parts: ['número aleatorio entre', { input: '-200' }, 'y', { input: '200' }],
};
const drop: ScriptBlock = {
  id: 'drop', shape: 'stack', category: 'motion', parts: ['ir a x:', { input: '0', block: randomX }, 'y:', { input: '140' }],
};
const touchingBowl: ScriptBlock = { id: 'bowl', shape: 'boolean', category: 'sensing', parts: ['¿tocando', { input: 'Cuenco ▾' }, '?'] };
const speed: ScriptBlock = { id: 'speed', shape: 'reporter', category: 'variables', parts: ['velocidad y'] };
const fallen: ScriptBlock = {
  id: 'equals', shape: 'boolean', category: 'operators', parts: [{ input: '', block: speed }, '=', { input: '5' }],
};
const both: ScriptBlock = {
  id: 'and', shape: 'boolean', category: 'operators',
  parts: [{ hex: '', block: touchingBowl }, 'y', { hex: '', block: fallen }],
};
const gold: ScriptBlock = { id: 'gold', shape: 'c-block', category: 'control', parts: ['si', { hex: '' }, 'entonces'], condition: both };

test('blockText reads the blocks sitting in input and hexagon slots', () => {
  assert.equal(blockText(drop), 'ir a x: número aleatorio entre -200 y 200 y: 140');
  assert.equal(blockText(both), '¿tocando Cuenco ▾ ? y velocidad y = 5');
  assert.equal(blockText(gold), 'si ¿tocando Cuenco ▾ ? y velocidad y = 5 entonces');
  // A `condition` fills the first hexagon slot that holds no block of its own.
  const half: ScriptBlock = { ...both, parts: [{ hex: '', block: touchingBowl }, 'y', { hex: '' }], condition: fallen };
  assert.equal(blockText(half), '¿tocando Cuenco ▾ ? y velocidad y = 5');
});

test('slotBlocks lists the blocks in a block\'s slots, nested ones too, left to right', () => {
  assert.deepEqual(slotBlocks(drop).map((b) => b.id), ['random']);
  assert.deepEqual(slotBlocks(gold).map((b) => b.id), ['and', 'bowl', 'equals', 'speed']);
  assert.deepEqual(slotBlocks(flag), []);
});

test('flattenScript lists the blocks held in slots right after their block; conditions stay out', () => {
  const script = scriptAt([{ add: [flag, gold, { ...drop, inside: 'gold' }] }], 0);
  assert.deepEqual(flattenScript(script).map((b) => b.id), ['flag', 'gold', 'drop', 'random']);
  const held: ScriptBlock = { ...gold, condition: undefined, parts: ['si', { hex: '', block: both }, 'entonces'] };
  assert.deepEqual(flattenScript(scriptAt([{ add: [held] }], 0)).map((b) => b.id), ['gold', 'and', 'bowl', 'equals', 'speed']);
});
