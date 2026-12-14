import { AuthError, call } from '@/app/auth/authApi';
import { extractErrors } from '@/app/auth/authLogic';
import {
  buildQuestionBody,
  forumErrors,
  normalizeAnswer,
  normalizeQuestion,
} from './forumLogic';

// API ASP.NET : GET /forum/questions, GET /forum/questions/{id},
// POST /forum/questions (rôle Citoyen), POST /forum/questions/{id}/answers (rôle Lawyer).

const ok = (status) => status >= 200 && status < 300;

async function request(path, options) {
  const { status, payload } = await call(path, options);
  if (!ok(status)) throw new AuthError(forumErrors(status, payload, extractErrors));
  return payload;
}

export async function fetchQuestions() {
  const payload = await request('/forum/questions');
  const list = Array.isArray(payload) ? payload : payload?.items;
  return Array.isArray(list) ? list.map(normalizeQuestion) : [];
}

export async function fetchQuestion(id) {
  const payload = await request(`/forum/questions/${encodeURIComponent(id)}`);
  return normalizeQuestion(payload);
}

export async function createQuestion(form, token) {
  const payload = await request('/forum/questions', {
    method: 'POST',
    body: buildQuestionBody(form),
    token,
  });
  return normalizeQuestion(payload);
}

export async function createAnswer(questionId, body, token) {
  const payload = await request(`/forum/questions/${encodeURIComponent(questionId)}/answers`, {
    method: 'POST',
    body: { body: body.trim() },
    token,
  });
  return normalizeAnswer(payload);
}
