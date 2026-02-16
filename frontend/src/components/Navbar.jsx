import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Menu, X, Hexagon, GitFork, Home } from 'lucide-react';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [location]);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (query) {
      if (query.includes(',') || query.includes('\n')) {
        navigate('/graph', { state: { bulkPairs: query } });
      } else {
        navigate(`/profile/${query}`);
      }
      setSearchQuery('');
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'glass shadow-lg shadow-black/20'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <div className="relative">
              <Hexagon
                className="w-8 h-8 text-primary transition-transform duration-300 group-hover:scale-110"
                strokeWidth={1.5}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold text-primary-light">E</span>
              </div>
            </div>
            <span className="font-heading text-lg font-bold tracking-tight text-text-primary">
              ENS <span className="text-primary-light">Explorer</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            <NavLink to="/" active={isActive('/')}>
              <Home className="w-4 h-4" />
              Home
            </NavLink>
            <NavLink to="/graph" active={isActive('/graph')}>
              <GitFork className="w-4 h-4" />
              Graph
            </NavLink>
          </div>

          {/* Desktop Search */}
          <div className="hidden md:block">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ENS name..."
                className="w-64 pl-10 pr-4 py-2 rounded-xl bg-dark-800/80 border border-glass-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/25 transition-all duration-200"
              />
            </form>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileOpen && (
        <div className="md:hidden glass border-t border-glass-border animate-fade-in">
          <div className="px-4 py-4 space-y-2">
            <form onSubmit={handleSearch} className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ENS name..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-dark-800/80 border border-glass-border text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-primary/50 transition-all duration-200"
              />
            </form>
            <MobileNavLink to="/" active={isActive('/')}>
              <Home className="w-4 h-4" /> Home
            </MobileNavLink>
            <MobileNavLink to="/graph" active={isActive('/graph')}>
              <GitFork className="w-4 h-4" /> Graph
            </MobileNavLink>
          </div>
        </div>
      )}
    </nav>
  );
};

const NavLink = ({ to, active, children }) => (
  <Link
    to={to}
    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
      active
        ? 'bg-primary/15 text-primary-light'
        : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
    }`}
  >
    {children}
  </Link>
);

const MobileNavLink = ({ to, active, children }) => (
  <Link
    to={to}
    className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
      active
        ? 'bg-primary/15 text-primary-light'
        : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
    }`}
  >
    {children}
  </Link>
);

export default Navbar;
