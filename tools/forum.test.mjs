// `node --test tools/forum.test.mjs` : logique pure du forum (Citoyen pose, Avocat répond).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CATEGORIES, buildQuestionBody, canAnswer, canAsk, excerpt, filterQuestions, forumErrors,
  formatDate, normalizeQuestion, validateAnswer, validateQuestion,
} from '../src/app/forum/forumLogic.js';
import { extractErrors } from '../src/app/auth/authLogic.js';

const citizen = { roles: ['Citoyen'] };
const lawyer = { roles: ['Lawyer'] };

test('droits : le citoyen pose, l\'avocat répond, le visiteur ni l\'un ni l\'autre', () => {
  assert.equal(canAsk(citizen), true);
  assert.equal(canAnswer(citizen), false);
  assert.equal(canAsk(lawyer), false);
  assert.equal(canAnswer(lawyer), true);
  assert.equal(canAsk(null), false);
  assert.equal(canAnswer(undefined), false);
});

test('validation d\'une question', () => {
  const ok = { title: 'Mon employeur peut-il me licencier ?', body: 'a'.repeat(30), category: 'travail' };
  assert.deepEqual(validateQuestion(ok), {});
  assert.equal(validateQuestion({ ...ok, title: 'court' }).title, 'forum.err.titleMin');
  assert.equal(validateQuestion({ ...ok, title: 'x'.repeat(151) }).title, 'forum.err.titleMax');
  assert.equal(validateQuestion({ ...ok, title: '          ' }).title, 'forum.err.titleMin'); // espaces ignorés
  assert.equal(validateQuestion({ ...ok, body: 'trop court' }).body, 'forum.err.bodyMin');
  assert.equal(validateQuestion({ ...ok, body: 'x'.repeat(4001) }).body, 'forum.err.bodyMax');
  assert.equal(validateQuestion({ ...ok, category: '' }).category, 'forum.err.categoryRequired');
  assert.equal(validateQuestion({ ...ok, category: 'inconnue' }).category, 'forum.err.categoryRequired');
  assert.deepEqual(buildQuestionBody({ title: ' T ', body: ' B ', category: 'penal' }), { title: 'T', body: 'B', category: 'penal' });
});

test('validation d\'une réponse', () => {
  assert.deepEqual(validateAnswer({ body: 'a'.repeat(20) }), {});
  assert.equal(validateAnswer({ body: 'ok' }).body, 'forum.err.answerMin');
  assert.equal(validateAnswer({ body: 'x'.repeat(4001) }).body, 'forum.err.answerMax');
});

test('normalisation de la réponse de l\'API', () => {
  const q = normalizeQuestion({
    id: 7, title: 'T', body: 'B', category: 'penal', authorName: 'Ali', createdAt: '2026-12-14T10:00:00.1234567Z',
    answers: [{ id: 1, body: 'R', lawyerName: 'Me Ben Salah', createdAt: '2026-12-14T11:00:00Z' }],
  });
  assert.equal(q.id, '7');
  assert.equal(q.answersCount, 1);
  assert.equal(q.answers[0].lawyerName, 'Me Ben Salah');
  assert.equal(q.createdAt, Date.UTC(2026, 11, 14, 10, 0, 0, 123));
  assert.equal(normalizeQuestion({ category: 'nimporte' }).category, 'autre');
  assert.equal(normalizeQuestion({ answersCount: 3 }).answersCount, 3);
});

test('filtre : texte, catégorie, sans réponse, tri du plus récent', () => {
  const list = [
    { id: '1', title: 'Divorce à l\'amiable', body: 'conditions', authorName: 'A', category: 'famille', answersCount: 2, createdAt: 100 },
    { id: '2', title: 'Licenciement abusif', body: 'préavis', authorName: 'B', category: 'travail', answersCount: 0, createdAt: 300 },
    { id: '3', title: 'عقد الشغل', body: 'فسخ العقد', authorName: 'C', category: 'travail', answersCount: 0, createdAt: 200 },
  ];
  assert.deepEqual(filterQuestions(list).map((x) => x.id), ['2', '3', '1']);
  assert.deepEqual(filterQuestions(list, { category: 'travail' }).map((x) => x.id), ['2', '3']);
  assert.deepEqual(filterQuestions(list, { unansweredOnly: true }).map((x) => x.id), ['2', '3']);
  assert.deepEqual(filterQuestions(list, { q: 'LICENCIEMENT preavis' }).map((x) => x.id), ['2']);
  assert.deepEqual(filterQuestions(list, { q: 'عقد' }).map((x) => x.id), ['3']);
  assert.deepEqual(filterQuestions(list, { q: 'inexistant' }), []);
});

test('extrait, date, erreurs HTTP', () => {
  assert.equal(excerpt('court'), 'court');
  const long = 'mot '.repeat(100);
  assert.ok(excerpt(long, 50).endsWith('…') && excerpt(long, 50).length <= 51);
  assert.match(formatDate(Date.UTC(2026, 11, 14), 'fr'), /2026/);
  assert.equal(formatDate(NaN, 'fr'), '');
  assert.deepEqual(forumErrors(401, null, extractErrors), ['forum.err.loginRequired']);
  assert.deepEqual(forumErrors(403, null, extractErrors), ['forum.err.forbidden']);
  assert.deepEqual(forumErrors(404, null, extractErrors), ['forum.err.notFound']);
  assert.deepEqual(forumErrors(0, null, extractErrors), ['auth.err.network']);
  assert.deepEqual(forumErrors(400, { errors: { Title: ['x'] } }, extractErrors), ['x']);
  assert.equal(CATEGORIES.includes('autre'), true);
});
