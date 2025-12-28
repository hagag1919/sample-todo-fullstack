import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const LOCAL_TOKEN = 'todoapp-token';
const LOCAL_USER = 'todoapp-user';

const AuthContext = createContext({
  token: null,
  user: null,
  login: () => {},
  logout: () => {}
});

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(LOCAL_TOKEN));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(LOCAL_USER);
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem(LOCAL_TOKEN, token);
    } else {
      localStorage.removeItem(LOCAL_TOKEN);
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(LOCAL_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(LOCAL_USER);
    }
  }, [user]);

  const login = useCallback((newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      login,
      logout
    }),
    [token, user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => useContext(AuthContext);
