import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('medcore_token');
    const savedUser = localStorage.getItem('medcore_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const res = await API.post('/auth/login', { username, password });
    const { token: t, user: u } = res.data;
    localStorage.setItem('medcore_token', t);
    localStorage.setItem('medcore_user', JSON.stringify(u));
    setToken(t);
    setUser(u);
    return u;
  };

  const register = async (username, password, role) => {
    const res = await API.post('/auth/register', { username, password, role });
    const { token: t, user: u } = res.data;
    localStorage.setItem('medcore_token', t);
    localStorage.setItem('medcore_user', JSON.stringify(u));
    setToken(t);
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('medcore_token');
    localStorage.removeItem('medcore_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);