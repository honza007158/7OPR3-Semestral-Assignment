import { createContext, useContext, useState } from 'react';
import api, { clearStoredSession } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [username, setUsername] = useState(() => localStorage.getItem('username'));
  const [role, setRole] = useState(() => localStorage.getItem('role'));

  const saveSession = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
    localStorage.setItem('role', data.role);
    setToken(data.token);
    setUsername(data.username);
    setRole(data.role);
  };

  const login = async (user, password) => {
    const { data } = await api.post('/auth/login', { username: user, password });
    saveSession(data);
  };

  const register = async (user, password) => {
    const { data } = await api.post('/auth/register', { username: user, password });
    saveSession(data);
  };

  const logout = () => {
    clearStoredSession();
    setToken(null);
    setUsername(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        username,
        role,
        isAuthenticated: Boolean(token),
        isAdmin: role === 'ADMIN',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
