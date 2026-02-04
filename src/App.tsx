import { useState, useEffect, useCallback } from 'react';
import { BookingProvider } from './context/BookingContext';
import { UserProvider } from './contexts/UserContext';
import { AdminProvider, useAdmin } from './contexts/AdminContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Pricing } from './components/Pricing';
import { About } from './components/About';
import { Testimonials } from './components/Testimonials';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';
import { MyBookings } from './components/MyBookings';
import UserAuthModal from './components/UserAuthModal';
import UserDashboard from './components/UserDashboard';
import AdminLoginPage from './components/AdminLoginPage';
import AdminPanel from './components/AdminPanel';

const ADMIN_SECRET_PATHS = ['#/admin-portal', '#/sparklewash-admin', '#/manage'];

function AppContent() {
  const { isAdminLoggedIn } = useAdmin();
  
  // User modals
  const [showUserAuth, setShowUserAuth] = useState(false);
  const [showUserDashboard, setShowUserDashboard] = useState(false);
  
  // Admin modals
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  
  // Secret Click Counter
  const [clickCount, setClickCount] = useState(0);

  // Function to open admin panel/login
  const openAdminAccess = useCallback(() => {
    if (isAdminLoggedIn) {
      setShowAdminPanel(true);
      setShowAdminLogin(false);
    } else {
      setShowAdminLogin(true);
      setShowAdminPanel(false);
    }
  }, [isAdminLoggedIn]);

  // 1. URL HASH & QUERY PARAM CHECK
  useEffect(() => {
    const checkAdminAccess = () => {
      const hash = window.location.hash;
      const search = window.location.search;
      
      const isAdminHash = ADMIN_SECRET_PATHS.some(path => hash === path);
      const isAdminQuery = search.includes('admin=access');
      
      if (isAdminHash || isAdminQuery) {
        openAdminAccess();
        // Clear the URL to hide the secret, but delay slightly to ensure state updates
        setTimeout(() => {
            window.history.pushState('', document.title, window.location.pathname);
        }, 500);
      }
    };

    checkAdminAccess();
    window.addEventListener('hashchange', checkAdminAccess);
    return () => window.removeEventListener('hashchange', checkAdminAccess);
  }, [openAdminAccess]);

  // 2. KEYBOARD SHORTCUT (Shift + A)
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Check if user is not typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if (e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        openAdminAccess();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [openAdminAccess]);

  // 3. SECRET CLICK HANDLER (5 clicks on Copyright)
  const handleSecretClick = () => {
    setClickCount(prev => {
      const newCount = prev + 1;
      if (newCount >= 5) {
        openAdminAccess();
        return 0; // Reset
      }
      return newCount;
    });
    
    // Reset count after 2 seconds of inactivity
    setTimeout(() => setClickCount(0), 2000);
  };

  const handleAdminLoginSuccess = () => {
    setShowAdminLogin(false);
    setShowAdminPanel(true);
  };

  const handleAdminPanelClose = () => {
    setShowAdminPanel(false);
    window.history.pushState('', document.title, window.location.pathname);
  };

  const handleAdminLoginClose = () => {
    setShowAdminLogin(false);
    window.history.pushState('', document.title, window.location.pathname);
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar 
        onUserLogin={() => setShowUserAuth(true)}
        onUserDashboard={() => setShowUserDashboard(true)}
      />
      <Hero />
      <Services />
      <About />
      <Pricing />
      <Testimonials />
      <Contact />
      <Footer onSecretClick={handleSecretClick} />
      
      {/* Booking Modals */}
      <BookingModal />
      <MyBookings />

      {/* User Auth Modal */}
      <UserAuthModal 
        isOpen={showUserAuth}
        onClose={() => setShowUserAuth(false)}
      />

      {/* User Dashboard */}
      <UserDashboard
        isOpen={showUserDashboard}
        onClose={() => setShowUserDashboard(false)}
      />

      {/* Admin Login Page */}
      <AdminLoginPage
        isOpen={showAdminLogin}
        onClose={handleAdminLoginClose}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      {/* Admin Panel */}
      <AdminPanel
        isOpen={showAdminPanel}
        onClose={handleAdminPanelClose}
      />
    </div>
  );
}

export function App() {
  return (
    <AdminProvider>
      <UserProvider>
        <BookingProvider>
          <AppContent />
        </BookingProvider>
      </UserProvider>
    </AdminProvider>
  );
}
