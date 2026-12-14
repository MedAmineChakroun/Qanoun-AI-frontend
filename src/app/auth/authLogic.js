// Logique d'authentification SANS React ni réseau : session, validation des formulaires,
// lecture des erreurs de l'API ASP.NET. Facile à tester seule (voir tools/auth.test.mjs).

export const ROLE_CITOYEN = 'Citoyen';
export const ROLE_LAWYER = 'Lawyer'; // nom du rôle côté API ; affiché « Avocat »

// Les textes sont des clés de traduction (voir src/libs/i18n/locales) : l'interface les traduit.
export const ROLE_OPTIONS = [
  { value: ROLE_CITOYEN, labelKey: 'auth.role.Citoyen', descriptionKey: 'auth.role.CitoyenDesc' },
  { value: ROLE_LAWYER, labelKey: 'auth.role.Lawyer', descriptionKey: 'auth.role.LawyerDesc' },
];

/** Clé de traduction du nom d'un rôle de l'API (« Lawyer » s'affiche « Avocat » / « محامٍ »). */
export function roleLabelKey(role) {
  return role === ROLE_LAWYER || role === ROLE_CITOYEN ? `auth.role.${role}` : null;
}

/**
 * Les messages sont soit une clé « auth.… » / « forum.… » à traduire, soit un texte brut
 * venu de l'API (déjà lisible). localize() traduit seulement les clés.
 */
export function localize(t, message) {
  return typeof message === 'string' && /^(auth|forum)\./.test(message) ? t(message) : message;
}

export function hasRole(user, role) {
  return Array.isArray(user?.roles) && user.roles.includes(role);
}

// ---------- Session ----------

export const STORAGE_KEY = 'qanoun.session';
const EXPIRY_SKEW_MS = 30_000; // on considère le jeton expiré 30 s avant l'heure réelle

/** « 2026-12-14T11:30:00.1234567Z » (ou sans « Z ») -> millisecondes UTC, ou NaN. */
export function parseExpiry(value) {
  if (typeof value !== 'string') return Number.NaN;
  let text = value.trim();
  // .NET écrit 7 décimales ; on garde 3 (précision de Date)
  text = text.replace(/(\.\d{3})\d+/, '$1');
  // une date sans fuseau est lue comme heure locale : l'API envoie de l'UTC
  if (!/(Z|[+-]\d{2}:?\d{2})$/i.test(text)) text += 'Z';
  return Date.parse(text);
}

/** Réponse de l'API (register / login) -> session stockable, ou null si elle est incomplète. */
export function createSession(data) {
  if (!data || typeof data.token !== 'string' || !data.token) return null;
  const expiresAt = parseExpiry(data.expiresAt);
  if (Number.isNaN(expiresAt)) return null;
  return {
    token: data.token,
    expiresAt,
    user: {
      id: data.userId,
      email: data.email,
      fullName: data.fullName,
      roles: Array.isArray(data.roles) ? data.roles : [],
    },
  };
}

export function isExpired(session, now = Date.now()) {
  return !session || now >= session.expiresAt - EXPIRY_SKEW_MS;
}

export function loadSession(storage, now = Date.now()) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    const valid =
      session &&
      typeof session.token === 'string' &&
      typeof session.expiresAt === 'number' &&
      session.user &&
      typeof session.user.id === 'string';
    if (!valid || isExpired(session, now)) {
      storage.removeItem(STORAGE_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveSession(storage, session) {
  try {
    if (session) storage?.setItem(STORAGE_KEY, JSON.stringify(session));
    else storage?.removeItem(STORAGE_KEY);
  } catch {
    // stockage indisponible (navigation privée…) : la session reste en mémoire
  }
}

// ---------- Formulaires ----------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_HINT = 'auth.passwordHint';

/** Mêmes règles qu'ASP.NET Identity (longueur 8 + règles par défaut). Renvoie une clé de message ou ''. */
export function passwordProblem(password) {
  if (!password) return 'auth.err.passwordRequired';
  if (password.length < 8) return 'auth.err.pwMin';
  if (!/[A-Z]/.test(password)) return 'auth.err.pwUpper';
  if (!/[a-z]/.test(password)) return 'auth.err.pwLower';
  if (!/[0-9]/.test(password)) return 'auth.err.pwDigit';
  if (!/[^A-Za-z0-9]/.test(password)) return 'auth.err.pwSpecial';
  return '';
}

/** Clé de message si l'adresse est vide ou invalide, sinon ''. */
export function emailProblem(email) {
  if (!email?.trim()) return 'auth.err.emailRequired';
  if (!EMAIL_RE.test(email.trim())) return 'auth.err.emailInvalid';
  return '';
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email?.trim()) errors.email = 'auth.err.emailRequired';
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'auth.err.emailInvalid';
  if (!password) errors.password = 'auth.err.passwordRequired';
  return errors;
}

export function validateRegister({ fullName, email, password, confirm, role, barNumber }) {
  const errors = {};
  if (!fullName?.trim()) errors.fullName = 'auth.err.nameRequired';
  if (!email?.trim()) errors.email = 'auth.err.emailRequired';
  else if (!EMAIL_RE.test(email.trim())) errors.email = 'auth.err.emailInvalid';
  const pwd = passwordProblem(password);
  if (pwd) errors.password = pwd;
  else if (password !== confirm) errors.confirm = 'auth.err.confirmMismatch';
  if (role !== ROLE_CITOYEN && role !== ROLE_LAWYER) errors.role = 'auth.err.roleRequired';
  if (role === ROLE_LAWYER && !barNumber?.trim()) {
    errors.barNumber = 'auth.err.barRequired';
  }
  return errors;
}

/** Corps JSON attendu par POST /api/auth/register. */
export function buildRegisterBody({ fullName, email, password, role, barNumber }) {
  const body = {
    fullName: fullName.trim(),
    email: email.trim(),
    password,
    role,
  };
  if (role === ROLE_LAWYER) body.barNumber = barNumber.trim();
  return body;
}

// ---------- Erreurs de l'API ----------

const TRANSLATIONS = [
  [/invalid email or password/i, 'auth.err.invalidCredentials'],
  [/bar ?number is required/i, 'auth.err.barRequiredApi'],
  [/bar number is already registered/i, 'auth.err.barTaken'],
  [/role must be/i, 'auth.err.roleInvalid'],
  [/(email|username) '.*' is already taken/i, 'auth.err.emailTaken'],
  [/invalid email|valid e-?mail/i, 'auth.err.emailInvalid'],
  [/at least 8 characters|at least \d+ characters/i, 'auth.err.serverPwMin'],
  [/uppercase/i, 'auth.err.serverPwUpper'],
  [/lowercase/i, 'auth.err.serverPwLower'],
  [/digit/i, 'auth.err.serverPwDigit'],
  [/non alphanumeric/i, 'auth.err.serverPwSpecial'],
];

/** Message de l'API -> clé de traduction si on le connaît, sinon le texte brut. */
export function translateError(message) {
  const text = String(message ?? '');
  for (const [pattern, key] of TRANSLATIONS) {
    if (pattern.test(text)) return key;
  }
  return text;
}

/**
 * Messages d'erreur (clés de traduction, ou texte brut de l'API) à partir de la réponse.
 * Gère les deux formats d'ASP.NET : { errors: [..] } (erreurs métier)
 * et { errors: { Champ: [..] } } (validation automatique).
 */
export function extractErrors(status, payload) {
  if (status === 0) return ['auth.err.network'];
  const found = [];
  const errors = payload?.errors;
  if (Array.isArray(errors)) {
    found.push(...errors.filter((e) => typeof e === 'string'));
  } else if (errors && typeof errors === 'object') {
    Object.values(errors).forEach((list) => {
      if (Array.isArray(list)) found.push(...list.filter((e) => typeof e === 'string'));
      else if (typeof list === 'string') found.push(list);
    });
  }
  if (found.length === 0 && typeof payload?.title === 'string') found.push(payload.title);
  if (found.length === 0) {
    if (status === 401) return ['auth.err.invalidCredentials'];
    if (status >= 500) return ['auth.err.server'];
    return ['auth.err.generic'];
  }
  return [...new Set(found.map(translateError))];
}

/** Initiales pour l'avatar : « Amine Chakroun » -> « AC ». */
export function initials(fullName, email) {
  const words = String(fullName ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return String(email ?? '?').slice(0, 1).toUpperCase();
}
