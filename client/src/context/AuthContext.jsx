import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // 1. Initialize User from LocalStorage to prevent null on refresh
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true); // New: Loading state

  // 2. Effect to handle Token & Headers
  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        // Apply token to every request
        axios.defaults.headers.common['x-auth-token'] = token;
        localStorage.setItem('token', token);
      } else {
        // Clear token if none
        delete axios.defaults.headers.common['x-auth-token'];
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
      }
      setLoading(false); // Done loading
    };

    initializeAuth();
  }, [token]);

  // 3. Login Function (Updates State & LocalStorage)
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(userData)); // Save user data
  };

  // 4. Logout Function
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login'; // Force redirect
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};