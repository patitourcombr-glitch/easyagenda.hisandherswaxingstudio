
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { AppData } from './types';
import { storageService } from './services/storageService';
import SetupWizard from './components/Admin/SetupWizard';
import Dashboard from './components/Admin/Dashboard';
import BookingPage from './components/Client/BookingPage';
import Login from './components/Admin/Login';
import { COLORS } from './constants';

const App: React.FC = () => {
  const [data, setData] = useState<AppData>(storageService.load());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('ea_auth_active') === 'true';
  });
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent | Event) => {
      const stored = localStorage.getItem('easy_agenda_data');
      if (stored) {
        setData(JSON.parse(stored));
      }
      const auth = localStorage.getItem('ea_auth_active') === 'true';
      setIsAuthenticated(auth);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('storage_updated', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('storage_updated', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const isBookingPath = location.pathname.startsWith('/booking/');
    
    if (!isBookingPath) {
      if (!isAuthenticated && location.pathname !== '/login') {
        navigate('/login');
      } else if (isAuthenticated) {
        if (!data.isSetupComplete && location.pathname !== '/setup') {
          navigate('/setup');
        } else if (data.isSetupComplete && location.pathname === '/login') {
          navigate('/dashboard');
        } else if (location.pathname === '/') {
          navigate(data.isSetupComplete ? '/dashboard' : '/setup');
        }
        // Nota: Removemos o bloqueio automático de '/setup' quando isSetupComplete é true
      }
    }
  }, [data.isSetupComplete, isAuthenticated, navigate, location.pathname]);

  const updateData = (newData: AppData) => {
    setData(newData);
    storageService.save(newData);
  };

  const handleLogin = () => {
    localStorage.setItem('ea_auth_active', 'true');
    setIsAuthenticated(true);
  };

  return (
    <div className="min-h-screen transition-colors duration-300" style={{ backgroundColor: COLORS.background }}>
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/setup" element={<SetupWizard data={data} onUpdate={updateData} />} />
        <Route path="/dashboard" element={<Dashboard data={data} onUpdate={updateData} />} />
        <Route path="/booking/:slug" element={<BookingPage data={data} onUpdate={updateData} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;
