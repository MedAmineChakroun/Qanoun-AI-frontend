// `node --test tools/i18n.test.mjs` : les dictionnaires FR et AR ont les mêmes clés,
// et chaque clé utilisée dans le code existe dans les deux.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseWords } from '../src/libs/i18n/words.js';
import { CATEGORIES } from '../src/app/forum/forumLogic.js';

const read = (lang) => JSON.parse(fs.readFileSync(`src/libs/i18n/locales/${lang}/translation.json`, 'utf8'));
const flatten = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) => (typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`]));
const fr = read('fr');
const ar = read('ar');
const frKeys = new Set(flatten(fr));
const arKeys = new Set(flatten(ar));

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.jsx?$/.test(e.name)) files.push(p);
  }
})('src');

test('FR et AR : mêmes clés, aucune valeur vide', () => {
  assert.deepEqual([...frKeys].filter((k) => !arKeys.has(k)), []);
  assert.deepEqual([...arKeys].filter((k) => !frKeys.has(k)), []);
  for (const [name, dict] of [['fr', fr], ['ar', ar]]) {
    for (const key of flatten(dict)) {
      const value = key.split('.').reduce((o, k) => o[k], dict);
      assert.ok(String(value).trim(), `${name}: ${key} est vide`);
    }
  }
});

test('mêmes variables {{…}} et balises <code> dans les deux langues', () => {
  const vars = (s) => (String(s).match(/\{\{\w+\}\}|<\/?code>/g) ?? []).sort().join(',');
  for (const key of frKeys) {
    const get = (d) => key.split('.').reduce((o, k) => o[k], d);
    assert.equal(vars(get(ar)), vars(get(fr)), key);
  }
});

test('les clés utilisées dans le code existent', () => {
  const used = new Set();
  for (const file of files) {
    if (file.includes('libs/i18n') ) continue;
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(/\bt\(\s*['"]([\w.]+)['"]/g)) used.add(m[1]);
    for (const m of text.matchAll(/i18nKey="([\w.]+)"/g)) used.add(m[1]);
    for (const m of text.matchAll(/(?:labelKey|descriptionKey):\s*'([\w.]+)'/g)) used.add(m[1]);
    for (const m of text.matchAll(/['"`]((?:auth|forum)\.[\w.]+)['"`]/g)) used.add(m[1]);
    for (const m of text.matchAll(/\b(?:label|hint)="((?:auth|forum)\.[\w.]+)"/g)) used.add(m[1]);
  }
  assert.ok(used.size > 60, `seulement ${used.size} clés trouvées`);
  const missing = [...used].filter((k) => !frKeys.has(k) && !k.endsWith('.'));
  assert.deepEqual(missing, []);
});

test('clés dynamiques : exemples de questions, rôles, catégories du forum', () => {
  for (const c of CATEGORIES) assert.ok(frKeys.has(`forum.category.${c}`) && arKeys.has(`forum.category.${c}`), c);
  for (let i = 0; i < 8; i += 1) assert.ok(frKeys.has(`chat.samples.${i}`) && arKeys.has(`chat.samples.${i}`));
  for (const role of ['Citoyen', 'Lawyer']) assert.ok(frKeys.has(`auth.role.${role}`));
});

test('parseWords : mots en couleur entre *astérisques*', () => {
  assert.deepEqual(parseWords("Votre assistant *propulsé par l'IA*").map((w) => [w.text, Boolean(w.className)]), [
    ['Votre', false], ['assistant', false], ['propulsé', true], ['par', true], ["l'IA", true],
  ]);
  assert.deepEqual(parseWords(ar.home.slogan).map((w) => [w.text, Boolean(w.className)]), [
    ['سؤال', true], ['واحد،', false], ['محادثة', true], ['واحدة', false], ['في', false], ['كل', false], ['مرة', false],
  ]);
  assert.deepEqual(parseWords(''), []);
});
