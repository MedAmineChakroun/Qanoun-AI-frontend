// Logique du forum SANS React ni réseau : catégories, validation, filtrage, droits.
// Le citoyen (rôle « Citoyen ») pose les questions ; l'avocat (rôle « Lawyer ») y répond.
import { normalize } from '../../data/legalSearch.js';
import { ROLE_CITOYEN, ROLE_LAWYER, hasRole, parseExpiry } from '../auth/authLogic.js';

export const CATEGORIES = ['famille', 'travail', 'penal', 'immobilier', 'societes', 'civil', 'autre'];

export const TITLE_MIN = 10;
export const TITLE_MAX = 150;
export const BODY_MIN = 20;
export const BODY_MAX = 4000;

export const canAsk = (user) => hasRole(user, ROLE_CITOYEN);
export const canAnswer = (user) => hasRole(user, ROLE_LAWYER);

/** Erreurs de saisie d'une question : { champ: clé de traduction }. */
export function validateQuestion({ title, body, category }) {
  const errors = {};
  const t = (title ?? '').trim();
  const b = (body ?? '').trim();
  if (t.length < TITLE_MIN) errors.title = 'forum.err.titleMin';
  else if (t.length > TITLE_MAX) errors.title = 'forum.err.titleMax';
  if (!CATEGORIES.includes(category)) errors.category = 'forum.err.categoryRequired';
  if (b.length < BODY_MIN) errors.body = 'forum.err.bodyMin';
  else if (b.length > BODY_MAX) errors.body = 'forum.err.bodyMax';
  return errors;
}

export function validateAnswer({ body }) {
  const b = (body ?? '').trim();
  if (b.length < BODY_MIN) return { body: 'forum.err.answerMin' };
  if (b.length > BODY_MAX) return { body: 'forum.err.answerMax' };
  return {};
}

export function buildQuestionBody({ title, body, category }) {
  return { title: title.trim(), body: body.trim(), category };
}

/** Réponse de l'API (camelCase) -> objet utilisable par l'interface. */
export function normalizeQuestion(raw) {
  const answers = Array.isArray(raw?.answers) ? raw.answers.map(normalizeAnswer) : undefined;
  return {
    id: String(raw?.id ?? ''),
    title: String(raw?.title ?? ''),
    body: String(raw?.body ?? ''),
    category: CATEGORIES.includes(raw?.category) ? raw.category : 'autre',
    authorName: String(raw?.authorName ?? ''),
    createdAt: parseExpiry(raw?.createdAt),
    answersCount: Number(raw?.answersCount ?? answers?.length ?? 0) || 0,
    answers,
  };
}

export function normalizeAnswer(raw) {
  return {
    id: String(raw?.id ?? ''),
    body: String(raw?.body ?? ''),
    lawyerName: String(raw?.lawyerName ?? ''),
    createdAt: parseExpiry(raw?.createdAt),
  };
}

/** Questions les plus récentes d'abord ; filtres : texte, catégorie, sans réponse. */
export function filterQuestions(questions, { q = '', category = '', unansweredOnly = false } = {}) {
  const tokens = normalize(q).split(/\s+/).filter(Boolean);
  return questions
    .filter((item) => {
      if (category && item.category !== category) return false;
      if (unansweredOnly && item.answersCount > 0) return false;
      const haystack = normalize(`${item.title} ${item.body} ${item.authorName}`);
      return tokens.every((token) => haystack.includes(token));
    })
    .sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
}

/** Début du texte, coupé proprement sur un mot. */
export function excerpt(text, max = 180) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const space = cut.lastIndexOf(' ');
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd()}…`;
}

/** Date lisible dans la langue de l'interface ("" si la date est invalide). */
export function formatDate(timestamp, language) {
  if (!Number.isFinite(timestamp)) return '';
  try {
    return new Intl.DateTimeFormat(language === 'ar' ? 'ar-TN' : 'fr-FR', {
      dateStyle: 'medium',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toISOString().slice(0, 10);
  }
}

/** Erreurs du forum (clés de traduction) à partir de la réponse HTTP. */
export function forumErrors(status, payload, extract) {
  if (status === 0) return ['auth.err.network'];
  if (status === 401) return ['forum.err.loginRequired'];
  if (status === 403) return ['forum.err.forbidden'];
  if (status === 404) return ['forum.err.notFound'];
  return extract(status, payload);
}
