// Tests de la logique d'authentification : `node --test tools/auth.test.mjs`
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRegisterBody, createSession, extractErrors, initials, isExpired, loadSession,
  parseExpiry, passwordProblem, roleLabelKey, localize, saveSession, STORAGE_KEY, validateLogin,
  validateRegister, emailProblem, ROLE_CITOYEN, ROLE_LAWYER,
} from '../src/app/auth/authLogic.js';

const memory = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};
const api = { token: 'abc', expiresAt: '2026-12-14T12:00:00.1234567Z', userId: 'u1', email: 'a@b.tn', fullName: 'Amine Chakroun', roles: ['Lawyer'] };

test('parseExpiry : 7 décimales .NET, avec ou sans Z', () => {
  const t = Date.UTC(2026, 11, 14, 12, 0, 0, 123);
  assert.equal(parseExpiry('2026-12-14T12:00:00.1234567Z'), t);
  assert.equal(parseExpiry('2026-12-14T12:00:00.1234567'), t);
  assert.ok(Number.isNaN(parseExpiry(undefined)));
});

test('createSession / isExpired', () => {
  const s = createSession(api);
  assert.equal(s.user.fullName, 'Amine Chakroun');
  assert.deepEqual(s.user.roles, ['Lawyer']);
  assert.equal(isExpired(s, s.expiresAt - 60_000), false);
  assert.equal(isExpired(s, s.expiresAt - 10_000), true); // marge de 30 s
  assert.equal(createSession({ ...api, token: '' }), null);
  assert.equal(createSession({ ...api, expiresAt: 'x' }), null);
});

test('stockage : aller-retour, expirée, corrompue, indisponible', () => {
  const st = memory();
  const s = createSession(api);
  saveSession(st, s);
  assert.deepEqual(loadSession(st, s.expiresAt - 60_000), s);
  assert.equal(loadSession(st, s.expiresAt + 1), null);
  assert.equal(st.getItem(STORAGE_KEY), null); // purgée
  st.setItem(STORAGE_KEY, '{pas du json');
  assert.equal(loadSession(st), null);
  assert.equal(loadSession(null), null);
  assert.doesNotThrow(() => saveSession({ setItem() { throw new Error('quota'); } }, s));
});

test('mot de passe : règles Identity (clés de message)', () => {
  assert.equal(passwordProblem(''), 'auth.err.passwordRequired');
  assert.equal(passwordProblem('Ab1!'), 'auth.err.pwMin');
  assert.equal(passwordProblem('abcdefg1!'), 'auth.err.pwUpper');
  assert.equal(passwordProblem('ABCDEFG1!'), 'auth.err.pwLower');
  assert.equal(passwordProblem('Abcdefgh!'), 'auth.err.pwDigit');
  assert.equal(passwordProblem('Abcdefg12'), 'auth.err.pwSpecial');
  assert.equal(passwordProblem('Abcdef1!'), '');
});

test('validateLogin / validateRegister', () => {
  assert.deepEqual(validateLogin({ email: 'a@b.tn', password: 'x' }), {});
  assert.ok(validateLogin({ email: 'pas-un-mail', password: '' }).email);
  const ok = { fullName: 'A B', email: 'a@b.tn', password: 'Abcdef1!', confirm: 'Abcdef1!', role: ROLE_CITOYEN, barNumber: '' };
  assert.deepEqual(validateRegister(ok), {});
  assert.ok(validateRegister({ ...ok, confirm: 'autre' }).confirm);
  assert.ok(validateRegister({ ...ok, role: ROLE_LAWYER }).barNumber);
  assert.deepEqual(validateRegister({ ...ok, role: ROLE_LAWYER, barNumber: '12345' }), {});
  assert.ok(validateRegister({ ...ok, role: 'Admin' }).role);
});

test('corps d\'inscription : barNumber seulement pour un avocat', () => {
  const base = { fullName: ' A B ', email: ' a@b.tn ', password: 'p', barNumber: ' 77 ' };
  assert.deepEqual(buildRegisterBody({ ...base, role: ROLE_CITOYEN }), { fullName: 'A B', email: 'a@b.tn', password: 'p', role: 'Citoyen' });
  assert.deepEqual(buildRegisterBody({ ...base, role: ROLE_LAWYER }), { fullName: 'A B', email: 'a@b.tn', password: 'p', role: 'Lawyer', barNumber: '77' });
});

test('erreurs API : tableau, dictionnaire, réseau, vide', () => {
  assert.deepEqual(extractErrors(401, { errors: ['Invalid email or password.'] }), ['auth.err.invalidCredentials']);
  assert.deepEqual(extractErrors(400, { errors: { Email: ['Invalid email'], Password: ['texte inconnu'] } }), ['auth.err.emailInvalid', 'texte inconnu']);
  assert.deepEqual(extractErrors(400, { errors: ["Email 'a@b.tn' is already taken.", 'Passwords must have at least one uppercase (\'A\'-\'Z\').'] }),
    ['auth.err.emailTaken', 'auth.err.serverPwUpper']);
  assert.deepEqual(extractErrors(0, null), ['auth.err.network']);
  assert.deepEqual(extractErrors(401, null), ['auth.err.invalidCredentials']);
  assert.deepEqual(extractErrors(500, {}), ['auth.err.server']);
  assert.deepEqual(extractErrors(400, { errors: ['Bar number is already registered.'] }), ['auth.err.barTaken']);
});

test('libellés et localize', () => {
  assert.equal(roleLabelKey('Lawyer'), 'auth.role.Lawyer');
  assert.equal(roleLabelKey('Admin'), null);
  assert.equal(initials('Amine Chakroun'), 'AC');
  assert.equal(initials('', 'z@x.tn'), 'Z');
  const t = (key) => `<${key}>`;
  assert.equal(localize(t, 'auth.err.pwMin'), '<auth.err.pwMin>');
  assert.equal(localize(t, "Texte brut: avec deux-points. de l'API"), "Texte brut: avec deux-points. de l'API");
});

test('newsletter : adresse vide / invalide / valide', () => {
  assert.equal(emailProblem(''), 'auth.err.emailRequired');
  assert.equal(emailProblem('abc'), 'auth.err.emailInvalid');
  assert.equal(emailProblem(' a@b.tn '), '');
  assert.deepEqual(extractErrors(400, { errors: { Email: ['The Email field is not a valid e-mail address.'] } }), ['auth.err.emailInvalid']);
});
