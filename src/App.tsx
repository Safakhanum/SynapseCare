import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Features from './pages/Features';
import Reports from './pages/Reports';
import Therapy from './pages/Therapy';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import UserDashboard from './pages/UserDashboard';
import CounselorDashboard from './pages/CounselorDashboard';

function AppContent() {
  const { profile, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const isAuthenticated = profile !== null;
  const isCounselor = isAuthenticated && profile?.role === 'counselor';

  const renderPage = () => {
    if (currentPage === 'login') {
      return <Login onNavigate={setCurrentPage} />;
    }

    if (currentPage === 'user-dashboard' && isAuthenticated && !isCounselor) {
      return <UserDashboard onNavigate={setCurrentPage} />;
    }

    if (currentPage === 'counselor-dashboard' && isAuthenticated && isCounselor) {
      return <CounselorDashboard onNavigate={setCurrentPage} />;
    }

    switch (currentPage) {
      case 'home':
        return <Home onNavigate={setCurrentPage} />;
      case 'features':
        return <Features onNavigate={setCurrentPage} />;
      case 'reports':
        return <Reports onNavigate={setCurrentPage} />;
      case 'therapy':
        return <Therapy onNavigate={setCurrentPage} />;
      case 'about':
        return <About onNavigate={setCurrentPage} />;
      case 'contact':
        return <Contact onNavigate={setCurrentPage} />;
      default:
        return <Home onNavigate={setCurrentPage} />;
    }
  };

  const showHeaderFooter =
    currentPage !== 'login' &&
    currentPage !== 'user-dashboard' &&
    currentPage !== 'counselor-dashboard';

  return (
    <div className="min-h-screen bg-white">
      {showHeaderFooter && <Header currentPage={currentPage} onNavigate={setCurrentPage} />}
      <main>{renderPage()}</main>
      {showHeaderFooter && <Footer onNavigate={setCurrentPage} />}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
