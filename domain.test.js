import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAsset, filterAssets, getDashboardStats, assetsToCsv } from '../src/domain.js';

const sample = [
  normalizeAsset({ name: 'Extinguisher', category: 'Fire safety', status: 'Inspection due', location: 'Basement 1', notes: 'ABC unit' }, 'a1'),
  normalizeAsset({ name: 'Distribution board', category: 'Electrical', status: 'Operational', location: 'Ground floor' }, 'a2')
];

test('normalizes required fields and uses safe defaults', () => {
  assert.throws(() => normalizeAsset({ name: '', location: 'Roof' }), /name is required/i);
  const asset = normalizeAsset({ name: '  Pump  ', location: ' Plant room ', category: 'Unknown', status: 'Unknown' }, 'x');
  assert.equal(asset.name, 'Pump');
  assert.equal(asset.location, 'Plant room');
  assert.equal(asset.category, 'General');
  assert.equal(asset.status, 'Operational');
});

test('filters by text, category, and status', () => {
  assert.equal(filterAssets(sample, { query: 'abc' }).length, 1);
  assert.equal(filterAssets(sample, { category: 'Electrical' })[0].id, 'a2');
  assert.equal(filterAssets(sample, { status: 'Operational' }).length, 1);
});

test('calculates dashboard counts', () => {
  assert.deepEqual(getDashboardStats(sample), { total: 2, fireSafety: 1, needsAttention: 1, locations: 2 });
});

test('exports CSV with escaped quotes', () => {
  const csv = assetsToCsv([{ ...sample[0], name: 'Extinguisher, "ABC"' }]);
  assert.match(csv, /"Extinguisher, ""ABC"""/);
  assert.match(csv, /"Name","System","Condition"/);
});
