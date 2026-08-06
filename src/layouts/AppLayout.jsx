import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Plane, Settings, WifiOff, AlertTriangle, Compass, Layout, MapPin } from 'lucide-react';
import { useSettings } from '../features/settings/SettingsContext';

export const AppLayout = ({ isDemoMode }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [zuluTime, setZuluTime] = useState(new Date());
  const { isOnline } = useSettings();
  const location = useLocation();
  const navigate = useNavigate();

  // Time Tick (Zulu & Local)
  useEffect(() => {
    const timer = setInterval(() => {
      setZuluTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatZulu = (date) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}Z`;
  };

  const formatLocal = (date) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };

  // breadcrumbs calculation
  const getBreadcrumbs = () => {
    const pathnames = location.pathname.split('/').filter(x => x);
    if (pathnames.length === 0) return null;

    return (
      <nav aria-label="Breadcrumb" className="px-4 md:px-8 py-2 text-xs border-b border-aviation-border bg-aviation-card/20 select-none">
        <ol className="flex items-center gap-1.5 text-aviation-muted font-technical">
          <li>
            <NavLink to="/" className="hover:text-aviation-accent transition-colors duration-150">HOME</NavLink>
          </li>
          {pathnames.map((value, index) => {
            const last = index === pathnames.length - 1;
            const to = `/${pathnames.slice(0, index + 1).join('/')}`;
            const displayValue = value.toUpperCase();

            return (
              <li key={to} className="flex items-center gap-1.5">
                <span>/</span>
                {last ? (
                  <span className="text-aviation-accent font-medium">{displayValue}</span>
                ) : (
                  <NavLink to={to} className="hover:text-aviation-accent transition-colors duration-150">{displayValue}</NavLink>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  };

  const navItems = [
    { name: 'Home', path: '/', icon: <Compass size={14} /> },
    { name: 'Flights', path: '/flights', icon: <Layout size={14} /> },
    { name: 'Airports', path: '/airports', icon: <MapPin size={14} /> },
    { name: 'Settings', path: '/settings', icon: <Settings size={14} /> }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-aviation-bg text-aviation-text">
      
      {/* Offline Alert Banner */}
      {!isOnline && (
        <div className="bg-red-500/10 border-b border-red-500/20 text-red-600 px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 select-none z-50">
          <WifiOff size={14} className="animate-pulse" />
          SYSTEM OFFLINE: Local database backup active. Search and tracking are limited to cached flights.
        </div>
      )}

      {/* Sticky Main Navigation */}
      <header className="sticky top-0 z-40 bg-white/72 backdrop-blur-[24px] border-b border-aviation-border transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-3 font-semibold text-aviation-text group select-none">
            <div className="p-2 rounded-md bg-aviation-bg text-aviation-accent border border-aviation-border/60 group-hover:text-aviation-accentHover transition-colors duration-200 flex items-center justify-center">
              <Plane size={16} className="transform -rotate-45" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-wide leading-none text-aviation-text">PAKISTAN FIDS</span>
              <span className="text-[10px] uppercase tracking-wider text-aviation-muted mt-0.5">Flight Telemetry</span>
            </div>
          </NavLink>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? 'text-aviation-accent bg-aviation-accent-subtle font-semibold border border-aviation-accent/10 shadow-sm' 
                    : 'text-aviation-muted hover:text-aviation-text hover:bg-aviation-bg/50 border border-transparent'}
                `}
              >
                {item.icon}
                {item.name}
              </NavLink>
            ))}
          </nav>

          {/* Instrument Time Dashboard */}
          <div className="hidden lg:flex items-center gap-5 border-l border-aviation-border/60 pl-6 font-sans text-xs select-none">
            <div className="flex flex-col items-end">
              <span className="text-aviation-accent font-semibold">{formatZulu(zuluTime)}</span>
              <span className="text-[9px] text-aviation-muted tracking-wider uppercase font-semibold">Zulu (UTC)</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="font-semibold text-aviation-text">{formatLocal(zuluTime)}</span>
              <span className="text-[9px] text-aviation-muted tracking-wider uppercase font-semibold">Local (PKT)</span>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(prev => !prev)}
            className="md:hidden p-2 text-aviation-muted hover:text-aviation-text hover:bg-aviation-border/30 rounded transition-colors duration-200 cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-aviation-border bg-aviation-card px-4 py-4 space-y-2 select-none animate-slide-down">
            {navItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-150
                  ${isActive 
                    ? 'text-aviation-accent bg-aviation-accent-subtle border border-aviation-accent/15' 
                    : 'text-aviation-muted hover:text-aviation-text hover:bg-aviation-border/20 border border-transparent'}
                `}
              >
                {item.icon}
                {item.name}
              </NavLink>
            ))}
            
            {/* Mobile Clocks */}
            <div className="pt-4 border-t border-aviation-border flex justify-between px-4 font-technical text-[10px] text-aviation-muted">
              <div>
                <span className="block text-aviation-accent text-xs font-semibold">{formatZulu(zuluTime)}</span>
                ZULU CLOCK
              </div>
              <div className="text-right">
                <span className="block text-aviation-text text-xs font-semibold">{formatLocal(zuluTime)}</span>
                LOCAL PKT
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Breadcrumbs */}
      {getBreadcrumbs()}

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col">
        <Outlet />
      </main>

      {/* System Diagnostics Footer */}
      <footer className="mt-auto border-t border-aviation-border bg-white select-none py-6 text-xs text-aviation-muted">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4 font-sans">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2 font-medium uppercase tracking-wider text-[10px]">
            <div>
              SYSTEM STATUS: <span className={isOnline ? "text-green-600 font-bold" : "text-red-500 font-bold"}>
                {isOnline ? "ONLINE" : "OFFLINE"}
              </span>
            </div>
            <div>
              VERSION: <span className="text-aviation-text font-bold">v1.2.0-STABLE</span>
            </div>
            <div>
              LAST SYNC: <span className="text-aviation-accent font-bold">{formatLocal(zuluTime)} PKT</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-[10px] tracking-wider font-semibold">
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:text-aviation-accent transition-colors duration-150 underline decoration-aviation-border hover:decoration-aviation-accent"
            >
              GITHUB REPO
            </a>
            <span className="text-aviation-border">|</span>
            <a 
              href="#" 
              className="hover:text-aviation-accent transition-colors duration-150 font-bold uppercase tracking-wider"
            >
              DEVELOPER PORTFOLIO
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
