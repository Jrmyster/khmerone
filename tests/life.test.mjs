import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { amount, areaM2, change, harvest, repair, words } from '../lib/life.ts';
const rows = JSON.parse(readFileSync('data/life.json', 'utf8'));
test('62 offline tools, two speech tools and 16 explicit provider guides have unique, searchable routes', () => {
  const pages = JSON.parse(readFileSync('data/publicSearch.generated.json', 'utf8'));
  const slugs = new Set(rows.map((r) => r.id));
  assert.equal(slugs.size, 80);
  assert.equal(rows.filter((r) => !!r.provider).length, 16);
  for (const row of rows) {
    const page = pages.find((p) => p.href === '/everyday/' + row.id);
    assert.ok(page, row.id);
    for (const l of ['en', 'km']) {
      assert.ok(page.fields.includes(row.title[l]));
      assert.ok(page.fields.includes(row.summary[l]));
    }
    assert.match(row.title.km, /[ក-៿]/);
    if (row.provider) {
      assert.equal(new URL(row.url).protocol, 'https:');
      assert.ok(slugs.has(row.related));
    } else assert.equal(row.url, '');
  }
});
test('market uses agreed rate and whole cents, including mixed Khmer digits', () => {
  assert.equal(change('១២5០០', '2000', '3', '4000'), 1500);
  assert.equal(change('15000', '2000', '3', '4000'), -1000);
  assert.equal(change('100', '0', '.1', '4000'), NaN);
  assert.equal(change('400', '0', '0.10', '4000'), 0);
  assert.equal(change('100', '', '0.01', '4101'), -58.99);
  assert.equal(words(1500), 'មួយពាន់ប្រាំរយ');
  assert.equal(words(0), 'សូន្យ');
  for (const bad of [undefined, '', '-2', '1e3', '2,0', '1.006', 'Infinity', '12 12'])
    assert.ok(Number.isNaN(amount(bad)));
  assert.ok(Number.isNaN(change('1', '1', '0', '0')));
});
test('season projections distinguish partial sacks, profit, loss and break even', () => {
  assert.deepEqual(harvest(1.5, 3000, 50, 1000, 2600000), {
    kg: 4500,
    sacks: 90,
    sales: 4500000,
    net: 1900000,
    minimum: 578,
  });
  assert.deepEqual(harvest(1, 101, 50, 2, 203), { kg: 101, sacks: 3, sales: 202, net: -1, minimum: 3 });
  assert.equal(harvest(1, 0, 50, 0, 0), null);
  assert.equal(harvest(1, 2, 0, 1, 0), null);
  assert.equal(areaM2(80, 50, true), 2000);
  assert.equal(areaM2(80, 50, false), 4000);
  assert.ok(Number.isNaN(areaM2(-1, 20, true)));
});
test('text preview keeps a single zero-width separator and optional spacing', () => {
  assert.equal(repair('  ខ្មែរ   ១\u200b\u200b២ ', true), 'ខ្មែរ ១\u200b២');
  assert.equal(repair('  ខ្មែរ   ១ ', false), '  ខ្មែរ   ១ ');
  assert.equal(repair('ខែ្មរ', true), 'ខ្មែរ');
});

import { compute, plans } from '../lib/plans.ts';
test('Everyday sections cover exactly the 50 additions and all formula prompts are paired', () => {
  const sections = JSON.parse(readFileSync('data/sections.json', 'utf8'));
  const keys = sections.flatMap(([en, km, list]) => list.split(' '));
  assert.deepEqual(
    keys,
    rows.slice(30).map((x) => x.id),
  );
  assert.equal(keys.length, 50);
  assert.equal(Object.keys(plans).length, 20);
  for (const [id, [en, km, outputs]] of Object.entries(plans)) {
    assert.ok(keys.includes(id));
    const x = en.split('|').map(() => 1);
    assert.equal(x.length, km.split('|').length);
    assert.equal(compute(id, x).length, outputs.split('|').length, id);
    assert.deepEqual(compute(id, []), []);
    assert.deepEqual(
      compute(
        id,
        x.map(() => NaN),
      ),
      [],
    );
    assert.deepEqual(
      compute(
        id,
        x.map(() => -1),
      ),
      [],
    );
  }
});
test('Household and business estimates preserve units, reject invalid divisors and show losses', () => {
  assert.deepEqual(compute('loan', [1200, 0, 12]), [100, 1200, 0]);
  assert.ok(Math.abs(compute('loan', [1000, 12, 12])[0] - 88.8488) < 0.001);
  assert.deepEqual(compute('split', [10000, 3]), [3333, 1]);
  assert.deepEqual(compute('goal', [100, 120, 0]), [0, 0]);
  assert.deepEqual(compute('fuel', [40, 20, 4000, 30]), [2, 240000]);
  assert.deepEqual(compute('fuel', [40, 0, 4000, 30]), []);
  assert.deepEqual(compute('tuktuk', [20000, 15000, 6000, 1000]), [22000, -2000]);
  assert.deepEqual(compute('water', [100, 98, 25, 0]), []);
  assert.deepEqual(compute('power', [100, 130, 500, 900]), [30, 15900]);
  assert.deepEqual(compute('irrigation', [10000, 5]), [50000, 50]);
  assert.deepEqual(compute('seed', [1.5, 50, 50]), [75, 2]);
  assert.deepEqual(compute('solar', [500, 3, 5, 110, 75, 750]), []);
});
