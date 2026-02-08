import React, { createContext, useContext, useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthState, User } from './types';
import { Layout } from './components/Layout';
import { api } from './services/api';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ReviewQueue from './pages/ReviewQueue';
import ReviewDetail from './pages/ReviewDetail';
import Developers from './pages/Developers';

// Auth Context
interface AuthContextType extends AuthState {
  login: (email: string) => Promise<boolean>;
  verify2FA: (code: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    requires2FA: false,
  });

  const login = async (email: string) => {
    const success = await api.auth.login(email);
    if (success) {
      setState(prev => ({ ...prev, requires2FA: true }));
      return true;
    }
    return false;
  };

  const verify2FA = async (code: string) => {
    const user = await api.auth.verify2FA(code);
    if (user) {
      setState({ isAuthenticated: true, user, requires2FA: false });
      return true;
    }
    return false;
  };

  const logout = () => {
    setState({ isAuthenticated: false, user: null, requires2FA: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, verify2FA, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, requires2FA } = useAuth();
  const location = useLocation();

  if (requires2FA) {
    return <Navigate to="/login" state={{ from: location, step: '2fa' }} replace />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="reviews" element={<ReviewQueue />} />
            <Route path="reviews/:id" element={<ReviewDetail />} />
            <Route path="developers" element={<Developers />} />
            <Route path="settings" element={<div className="p-4">Settings (Not implemented in MVP)</div>} />
          </Route>
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;