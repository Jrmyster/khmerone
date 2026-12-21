import test, { after } from 'node:test';
import { mkdtemp, rm } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const require = createRequire(realpathSync(resolve('node_modules/wrangler/package.json')));
const { build } = require('esbuild');
const temp = await mkdtemp(join(tmpdir(), 'directory-'));
after(() => rm(temp, { recursive: true, force: true }));
const outfile = join(temp, 'catalog.mjs');
await build({
  stdin: {
    contents:
      "export {default as paired} from './data/class-prompts.json';export * from './lib/directory'; export * from './lib/classroom'; export * from './lib/plans'; export {apps} from './data/apps';export {getPractice} from './data/phase3';export {default as extra} from './data/classroom.json'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile,
});
const {
  apps,
  getPractice,
  paired,
  extra,
  directoryMeta,
  filterDirectory,
  courseLevels,
  initialFilters,
  phones,
  featuredTeachers,
  intents,
  plans,
  classExamples,
  compute,
} = await import(pathToFileURL(outfile).href);
const ids = new Set(apps.map((a) => a.id));
test('145 distinct classroom starters include tasks and worked answers in both languages', () => {
  assert.equal(ids.size, 145);
  for (const a of apps) {
    const lesson = getPractice(a.id);
    if (lesson) {
      assert.match(paired[a.id][0], /[a-z]/i);
      assert.match(paired[a.id][1], /[ក-៿]/);
    }
    const task = lesson ? [lesson.task, lesson.model] : extra[a.id];
    assert.ok(task, a.id);
    for (const [en, km] of task) {
      assert.match(en, /[A-Za-z]/, a.id);
      assert.match(km, /[ក-៿]/, a.id);
    }
    assert.ok(courseLevels(a).length);
    const { categories } = directoryMeta(a);
    assert.equal(new Set(categories).size, categories.length);
  }
  for (const id of [...phones, ...featuredTeachers, ...Object.keys(extra)]) assert.ok(ids.has(id), id);
  assert.equal(apps.filter((a) => directoryMeta(a).connection === 'download').length, 78);
});
test('task searches have relevant first results and retain filter constraints', () => {
  for (const [words, tools] of intents) {
    const [target] = tools.split(' ');
    for (const id of tools.split(' ')) assert.ok(ids.has(id), id);
    for (const q of words.split('|')) {
      const found = filterDirectory(apps, { ...initialFilters, q }, []);
      assert.ok(
        found.slice(0, 3).some((a) => a.id === target),
        q,
      );
    }
  }
  assert.equal(
    filterDirectory(apps, { ...initialFilters, category: 'teaching-classroom' }, [])[0].id,
    'teacher-toolkit',
  );
  assert.ok(filterDirectory(apps, { ...initialFilters, format: 'one-phone' }, []).length > 10);
  for (const audience of ['teacher', 'student']) {
    const length = filterDirectory(apps, { ...initialFilters, audience }, []).length;
    assert.ok(length > 5 && length < apps.length);
  }
});
test('every calculator has a complete working classroom example', () => {
  for (const id of Object.keys(plans)) {
    const [values, tip, km] = classExamples[id];
    assert.ok(compute(id, values).length, id);
    assert.ok(tip && km);
  }
});
