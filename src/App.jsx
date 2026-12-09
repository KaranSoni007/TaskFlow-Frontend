import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './components/AuthPage';
import Navbar from './components/Navbar';
import TasksDashboard from './components/TasksDashboard';
import AdminRequestsPanel from './components/AdminRequestsPanel';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeView, setActiveView] = useState('tasks');

  useEffect(() => {
    if (user?.user_role !== 'superadmin' && activeView === 'admin') {
      setActiveView('tasks');
    }
  }, [user, activeView]);

  if (loading) {
    return <div className="loading-screen">Loading TaskFlow...</div>;
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <div className="app-shell">
      <Navbar activeView={activeView} onChangeView={setActiveView} />
      <main className="main-content">
        {activeView === 'admin' && user.user_role === 'superadmin' ? (
          <AdminRequestsPanel />
        ) : (
          <TasksDashboard />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
