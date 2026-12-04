import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  Menu,
  X,
  User as UserIcon,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/packages', label: 'Tour Packages' },
  { to: '/custom-trip', label: 'Custom Trip' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export const Navbar: React.FC = () => {
  const { user, isAdmin, logout } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-borderLight bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean text-sand">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-serif text-xl font-bold tracking-tight text-ocean">
              {settings.companyName}
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-slate-text sm:block">
              Bespoke Travel
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1.5 lg:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative rounded-lg px-3.5 py-2 text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-ivory font-semibold text-ocean'
                    : 'font-medium text-navy/80 hover:bg-ivory/70 hover:text-ocean'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  <span
                    className={`absolute inset-x-3.5 bottom-1 h-0.5 rounded-full bg-sand transition-all duration-300 ${
                      isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-borderLight bg-ivory px-3.5 py-1.5 text-sm font-medium text-navy transition hover:border-ocean/40"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-ocean text-xs font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="h-4 w-4 text-slate-text" />
              </button>

              {menuOpen && (
                <div
                  onMouseLeave={() => setMenuOpen(false)}
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-borderLight bg-white py-2 shadow-soft"
                >
                  <div className="border-b border-borderLight px-4 py-2">
                    <p className="truncate text-sm font-semibold text-navy">{user.name}</p>
                    <p className="truncate text-xs text-slate-text">{user.email}</p>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-navy hover:bg-ivory"
                  >
                    <LayoutDashboard className="h-4 w-4 text-teal" />
                    My Travel Dashboard
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-ocean hover:bg-ivory"
                    >
                      <ShieldCheck className="h-4 w-4 text-ocean" />
                      Admin Management
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 text-sm font-semibold text-navy transition hover:text-ocean"
              >
                Sign In
              </Link>
              <Link to="/register" className="btn-primary">
                <UserIcon className="h-4 w-4" />
                Join Free
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg border border-borderLight p-2 text-navy lg:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-borderLight bg-white px-4 py-5 lg:hidden">
          <div className="flex flex-col space-y-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'border-l-4 border-sand bg-ivory font-semibold text-ocean'
                      : 'font-medium text-navy hover:bg-ivory'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-4 border-t border-borderLight pt-4">
              {user ? (
                <div className="flex flex-col gap-2">
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="btn-outline w-full justify-start"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    My Dashboard
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="btn-primary w-full justify-start"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Portal
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="btn-outline text-center"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary text-center"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
