import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setAuthSession } from '@/app/authToken';
import { checkSession, loginRequest, registerRequest } from './authApi';
import { STORAGE_KEY, isExpired, loadSession, saveSession } from './authLogic';

const AuthContext = createContext(null);

const MAX_TIMEOUT = 2 ** 31 - 1; // limite de setTimeout

function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  // Le jeton est connu des appels API dès le premier rendu (avant les effets des pages).
  const [session, setSession] = useState(() => {
    const initial = loadSession(getStorage());
    setAuthSession(initial);
    return initial;
  });

  const commit = useCallback((next) => {
    setAuthSession(next);
    saveSession(getStorage(), next);
    setSession(next);
  }, []);

  const logout = useCallback(() => commit(null), [commit]);

  const login = useCallback(
    async (credentials) => {
      const next = await loginRequest(credentials);
      commit(next);
      return next.user;
    },
    [commit],
  );

  const register = useCallback(
    async (form) => {
      const next = await registerRequest(form);
      commit(next);
      return next.user;
    },
    [commit],
  );

  // Déconnexion automatique à l'expiration du jeton.
  useEffect(() => {
    if (!session) return undefined;
    const delay = Math.min(Math.max(session.expiresAt - Date.now(), 0), MAX_TIMEOUT);
    const timer = setTimeout(() => commit(null), delay);
    return () => clearTimeout(timer);
  }, [session, commit]);

  // Au chargement : l'API confirme que le jeton est encore accepté.
  // Seul un 401 déconnecte ; un serveur éteint ne doit pas vider la session.
  useEffect(() => {
    const token = session?.token;
    if (!token) return;
    checkSession(token).then((status) => {
      if (status === 401) commit(null);
    });
    // uniquement au premier rendu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Connexion / déconnexion dans un autre onglet.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== STORAGE_KEY) return;
      const next = loadSession(getStorage());
      setAuthSession(next);
      setSession(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo(
    () => ({
      isAuthenticated: !!session && !isExpired(session),
      user: session?.user ?? null,
      token: session?.token ?? null,
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth doit être utilisé dans <AuthProvider>.');
  return context;
}
