import { createContext, useEffect, useState } from 'react';
import { apiFetch, saveToken, clearToken, getToken } from '../services/api.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    apiFetch('/api/auth/me')
      .then((data) => setuser(data.user))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password, remember = true) {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    });
    saveToken(data.token, remember);
    setUser(data.user);
  }

  async function register(name, email, password) {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: { name, email, password },
    });
    saveToken(data.token);
    setUser(data.user);
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}