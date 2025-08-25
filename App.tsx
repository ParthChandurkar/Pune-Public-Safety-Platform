
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import WelcomePage from './pages/WelcomePage';
import PublicPortal from './pages/PublicPortal';
import PoliceDashboard from './pages/PoliceDashboard';
import PoliceLoginPage from './pages/PoliceLoginPage';
import PublicLoginPage from './pages/PublicLoginPage';
import { useAuth } from './hooks/useAuth';
import { Role } from './types';

const PoliceProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (!user || (user.role !== Role.CityAdmin && user.role !== Role.RegionAdmin)) {
    return <Navigate to="/police/login" replace />;
  }
  return <>{children}</>;
};

const PublicProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (!user || user.role !== Role.Public) {
    return <Navigate to="/public/login" replace />;
  }
  return <>{children}</>;
};


const App: React.FC = () => {
  return (
    <DataProvider>
      <AuthProvider>
        <Router />
      </AuthProvider>
    </DataProvider>
  );
};

const Router = () => {
  return (
     <HashRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/public/login" element={<PublicLoginPage />} />
        <Route path="/police/login" element={<PoliceLoginPage />} />
        <Route
          path="/public"
          element={
            <PublicProtectedRoute>
              <PublicPortal />
            </PublicProtectedRoute>
          }
        />
        <Route
          path="/police"
          element={
            <PoliceProtectedRoute>
              <PoliceDashboard />
            </PoliceProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
