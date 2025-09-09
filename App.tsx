import React from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Header from './components/Header';

const AppContent: React.FC = () => {
  const { user } = useAuth();

  return (
    <>
      <Header />
      {user ? <Dashboard /> : <Login />}
    </>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
