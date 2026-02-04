import { useState, useEffect } from 'react';
import { useBooking } from '../context/BookingContext';
import { useUser } from '../contexts/UserContext';

interface NavbarProps {
  onUserLogin: () => void;
  onUserDashboard: () => void;
}

export function Navbar({ onUserLogin, onUserDashboard }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { openBookingModal, openMyBookings, bookings } = useBooking();
  const { user, isUserLoggedIn, userLogout } = useUser();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeBookings = bookings.filter(b => b.status === 'confirmed').length;

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-white/95 backdrop-blur-md shadow-lg py-2' : 'bg-transparent py-4'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2 animate-fade-in-left">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <span className={`text-2xl font-bold transition-colors duration-300 ${isScrolled ? 'text-gray-800' : 'text-white'}`}>SparkleWash</span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6 animate-fade-in-right">
            {['Home', 'Services', 'Pricing', 'About', 'Contact'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className={`font-medium transition-all duration-300 hover:scale-110 ${isScrolled ? 'text-gray-700 hover:text-blue-600' : 'text-white/90 hover:text-white'}`}
              >
                {item}
              </a>
            ))}
            
            {/* My Bookings Button */}
            <button
              onClick={openMyBookings}
              className={`relative font-medium transition-all duration-300 hover:scale-110 ${isScrolled ? 'text-gray-700 hover:text-blue-600' : 'text-white/90 hover:text-white'}`}
            >
              My Bookings
              {activeBookings > 0 && (
                <span className="absolute -top-2 -right-4 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                  {activeBookings}
                </span>
              )}
            </button>

            {/* User Account Button */}
            {isUserLoggedIn ? (
              <div className="relative group">
                <button
                  className={`flex items-center gap-2 font-medium transition-all duration-300 ${isScrolled ? 'text-gray-700 hover:text-blue-600' : 'text-white/90 hover:text-white'}`}
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {user?.username ? user.username.charAt(0).toUpperCase() : user?.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden lg:block">{user?.username || user?.name.split(' ')[0]}</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 py-2">
                  <button
                    onClick={onUserDashboard}
                    className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    My Dashboard
                  </button>
                  <button
                    onClick={userLogout}
                    className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={onUserLogin}
                className={`font-medium transition-all duration-300 hover:scale-110 flex items-center gap-1 ${isScrolled ? 'text-gray-700 hover:text-blue-600' : 'text-white/90 hover:text-white'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Login
              </button>
            )}
            
            <button 
              onClick={() => openBookingModal()}
              className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-6 py-2 rounded-full font-semibold hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105"
            >
              Book Now
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <svg className={`w-6 h-6 transition-colors ${isScrolled ? 'text-gray-800' : 'text-white'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={`md:hidden overflow-hidden transition-all duration-500 ${isMobileMenuOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="py-4 space-y-3 bg-white/95 backdrop-blur-md rounded-lg mt-2 px-4">
            {['Home', 'Services', 'Pricing', 'About', 'Contact'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="block text-gray-700 font-medium hover:text-blue-600 transition-colors py-2 text-center"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item}
              </a>
            ))}
            
            <button
              onClick={() => {
                openMyBookings();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-gray-700 font-medium hover:text-blue-600 transition-colors py-2 flex items-center justify-center gap-2"
            >
              My Bookings
              {activeBookings > 0 && (
                <span className="w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                  {activeBookings}
                </span>
              )}
            </button>

            {isUserLoggedIn ? (
              <>
                <button
                  onClick={() => {
                    onUserDashboard();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-gray-700 font-medium hover:text-blue-600 transition-colors py-2 flex items-center justify-center gap-2"
                >
                  <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {user?.username ? user.username.charAt(0).toUpperCase() : user?.name.charAt(0).toUpperCase()}
                  </div>
                  My Dashboard ({user?.username || user?.name})
                </button>
                <button
                  onClick={() => {
                    userLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-red-600 font-medium hover:text-red-700 transition-colors py-2"
                >
                  Logout
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  onUserLogin();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-gray-700 font-medium hover:text-blue-600 transition-colors py-2 flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Login / Register
              </button>
            )}
            
            <button 
              onClick={() => {
                openBookingModal();
                setIsMobileMenuOpen(false);
              }}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white px-6 py-3 rounded-full font-semibold"
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
