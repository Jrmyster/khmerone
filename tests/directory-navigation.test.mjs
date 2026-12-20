import test from 'node:test';
import assert from 'node:assert/strict';
import { directoryView, safeDirectoryHref, navigationPath } from '../lib/directory-navigation.ts';

test('category, legacy directory, search, saved and collection links retain their intended view', () => {
  for (const [path,query,hash,expected] of [
    ['/','','','home'], ['/','','#apps','tools'], ['/','','#directory','tools'],
    ['/','?category=lab','','tools'], ['/','?saved=1','#directory','tools'],
    ['/','?view=collections','','collections'], ['/','','#collections','collections'],
    ['/','?tools=teacher-toolkit','','tools'], ['/search','?q=Python','','content'],
    ['/','?view=content&q=Python','','content'], ['/','?view=tools','','tools']
  ]) assert.equal(directoryView(path,query,hash),expected);
});
test('directory return context cannot redirect to another origin or non-directory path', () => {
  for (const href of ['/', '/?category=school&grade=high-school#directory','/search?q=Python','/?view=collections#collections']) assert.ok(safeDirectoryHref(href));
  for (const href of ['//example.com','/\\example.com','https://example.com','/teacher-toolkit','javascript:alert(1)',null,12]) assert.equal(safeDirectoryHref(href),false);
});

test('Cloudflare clean engine URLs share a return destination',()=>{ assert.equal(navigationPath('/engine-lab.html'),navigationPath('/engine-lab')); assert.equal(navigationPath('/learning/dictionary'),'/learning/dictionary'); });
