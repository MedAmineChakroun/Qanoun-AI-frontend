// `node --test tools/dark.test.mjs` : chaque couleur du code a une version sombre, et dark.css est à jour.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { OUTPUT, buildDarkCss, classesWithoutDarkStyle, scanClasses } from './make-dark-css.mjs';

test('aucune couleur écrite en dur sans équivalent sombre', () => {
  assert.ok(scanClasses().length > 40);
  assert.deepEqual(classesWithoutDarkStyle(), []);
});

test('src/styles/dark.css est à jour (relancer node tools/make-dark-css.mjs sinon)', () => {
  assert.equal(fs.readFileSync(OUTPUT, 'utf8'), buildDarkCss());
});
