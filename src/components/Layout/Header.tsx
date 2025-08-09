import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PawPrint, LogIn, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMobileMenuOpen(false); // Chiudi menu su logout
  };

  return (
   <header className="bg-white shadow-md border-b border-gray-100 sticky top-0 z-999">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 text-orange-600 hover:text-orange-700 transition-colors">
            <PawPrint className="h-8 w-8" />
            <span className="text-xl font-bold">STREETCATS</span>
          </Link>

          {/* Desktop menu */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-700 hover:text-orange-600 transition-colors font-medium">Home</Link>
            <Link to="/mappa" className="text-gray-700 hover:text-orange-600 transition-colors font-medium">Mappa</Link>
                 {user && (
              <>
                <Link to="/add-post" className="text-gray-700 hover:text-orange-600 transition-colors font-medium">
                  Aggiungi Post
                </Link>
                <Link to="/rimuovi-post" className="text-gray-700 hover:text-orange-600 transition-colors font-medium">
                  Rimuovi Post
                </Link>
              </>
            )}
          </nav>

          {/* Mobile hamburger */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-700">
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Auth (desktop only) */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-gray-700 font-medium hidden sm:block">Ciao, {user.username?.split(' ')[0]}</span>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:block">Esci</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="flex items-center space-x-1 text-gray-700 hover:text-orange-600 transition-colors">
                  <LogIn className="h-4 w-4" />
                  <span>Accedi</span>
                </Link>
                <Link to="/register" className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition-colors font-medium">
                  Registrati
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden px-4 pb-4 space-y-2">
          <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="block text-gray-700 hover:text-orange-600 font-medium">Home</Link>
          <Link to="/mappa" onClick={() => setIsMobileMenuOpen(false)} className="block text-gray-700 hover:text-orange-600 font-medium">Mappa</Link>
          {user && (
            <Link to="/add-post" onClick={() => setIsMobileMenuOpen(false)} className="block text-gray-700 hover:text-orange-600 font-medium">Aggiungi Post</Link>
          )}
          {!user && (
            <>
              <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="block text-gray-700 hover:text-orange-600 font-medium">Accedi</Link>
              <Link to="/register" onClick={() => setIsMobileMenuOpen(false)} className="block text-orange-600 font-medium">Registrati</Link>
            </>
          )}
          {user && (
            <button
              onClick={handleLogout}
              className="block w-full text-left text-gray-700 hover:text-orange-600 font-medium"
            >
              Esci
            </button>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
