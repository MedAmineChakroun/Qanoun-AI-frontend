import { buildRegisterBody, createSession, extractErrors } from './authLogic';

// API d'authentification ASP.NET Core (Amine). Sans « / » final.
const AUTH_URL = (
  import.meta.env.VITE_AUTH_API_URL ?? 'https://localhost:7095/api'
).replace(/\/+$/, '');

export class AuthError extends Error {
  constructor(messages) {
    super(messages[0]);
    this.name = 'AuthError';
    this.messages = messages;
  }
}

export async function call(path, { method = 'GET', body, token } = {}) {
  let response;
  try {
    response = await fetch(`${AUTH_URL}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // serveur éteint, mauvaise adresse, ou CORS non configuré côté API
    return { status: 0, payload: null };
  }
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // réponse sans corps JSON
  }
  return { status: response.status, payload };
}

async function authenticate(path, body) {
  const { status, payload } = await call(path, { method: 'POST', body });
  const session = status >= 200 && status < 300 ? createSession(payload) : null;
  if (!session) {
    throw new AuthError(
      status >= 200 && status < 300
        ? ['auth.err.unexpected']
        : extractErrors(status, payload),
    );
  }
  return session;
}

export const loginRequest = ({ email, password }) =>
  authenticate('/auth/login', { email: email.trim(), password });

export const registerRequest = (form) =>
  authenticate('/auth/register', buildRegisterBody(form));

/** Vérifie le jeton auprès de l'API. Renvoie le statut HTTP (0 = serveur injoignable). */
export async function checkSession(token) {
  const { status } = await call('/auth/me', { token });
  return status;
}

/**
 * Inscrit une adresse à la newsletter (POST /api/newsletter/subscribe).
 * Avec un jeton, le serveur relie l'abonnement au compte quand l'adresse est celle du compte.
 */
export async function subscribeRequest(email, token) {
  const { status, payload } = await call('/newsletter/subscribe', {
    method: 'POST',
    body: { email: email.trim() },
    token,
  });
  if (status >= 200 && status < 300) {
    return { alreadySubscribed: Boolean(payload?.alreadySubscribed) };
  }
  throw new AuthError(extractErrors(status, payload));
}
