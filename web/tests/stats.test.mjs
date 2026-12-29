import test from 'node:test';
import assert from 'node:assert/strict';
import { summary, status, scaleFor, quantile } from '../js/stats.js';
import { hops, SCENES } from '../js/route.js';
import { cityOf } from '../js/measure.js';
import { words } from '../js/lang.js';

const run = (...v) => v.map((ms, i) => ({ at: i * 1000, ms }));
const many = (n, f) => run(...Array.from({ length: n }, (_, i) => f(i)));

test('summary leaves lost probes out of the latency', () => {
  const s = summary(run(10, 12, null, 20, 10));
  assert.deepEqual([s.count, s.lost, s.median], [5, 1, 12]);
  assert.equal(s.jitter, 6);   // |12-10| and |10-20|; the pairs around the lost one do not count
  assert.equal(summary([]).median, null);
});
test('a pause in measuring is not jitter', () => {
  assert.equal(summary([{ at: 0, ms: 10 }, { at: 60000, ms: 90 }]).jitter, null);
});
test('status words', () => {
  assert.equal(status(run(10, 10)), 'wait');
  assert.equal(status(many(30, i => 10 + i % 2)), 'good');
  assert.equal(status(many(30, i => i === 9 ? null : 10)), 'good');   // one lost probe is no alarm
  assert.equal(status(many(30, i => i === 9 || i === 20 ? null : 10)), 'drops');
  assert.equal(status(many(30, i => i > 26 ? null : 10)), 'down');
  assert.equal(status(many(30, i => i % 2 ? 60 : 10)), 'shaky');
  assert.equal(status(many(30, i => i === 9 ? 235 : 10)), 'good');   // nor is one spike
  assert.equal(status(many(30, () => 240)), 'slow');
  assert.equal(status([...many(40, () => null), ...many(30, () => 9)]), 'good');   // old trouble is over
});
test('chart scale is a round number above the data', () => {
  assert.deepEqual([null, 5, 14, 30, 90, 5000].map(scaleFor), [20, 20, 50, 50, 200, 4000]);
});
test('quantile', () => assert.equal(quantile([5, 1, 3], 0.5), 3));
test('the route blames only the first bad hop', () => {
  for (const [name, s] of Object.entries(SCENES)) {
    const h = hops(name);
    assert.equal(h.findIndex(x => x.state === 'cause'), s.from ?? -1);
    assert.equal(h[4].state, 'quiet');
    assert.equal(h[6].lost, s.lost);
  }
});
test('the city comes from the reply', () => {
  assert.equal(cityOf('cache-sin-wsat1880064-SIN'), 'Singapore');
  assert.equal(cityOf('cache-iad-kiad7000001-IAD, cache-xsp-wsss1830055-XSP'), 'Singapore');
  assert.equal(cityOf('cache-abc-abc1-ABC'), 'ABC');
  assert.equal(cityOf(null), undefined);
});
test('both languages have the same texts', () => assert.deepEqual(Object.keys(words.id).sort(), Object.keys(words.en).sort()));
