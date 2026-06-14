import { Outlet, NavLink, Link } from 'react-router-dom';
import { Search, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../hooks/useAuth';
import { Avatar } from '../components/Avatar';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/courses', label: 'Courses' },
];

export const PublicLayout = () => {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-brand-600 dark:text-brand-300'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/courses"
              className="hidden md:inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm text-slate-500 ring-1 ring-slate-200 hover:ring-slate-300 dark:ring-slate-700 dark:text-slate-400"
            >
              <Search className="h-4 w-4" /> Search courses…
            </Link>
            <ThemeToggle />
            {user ? (
              <Link to="/dashboard" className="flex items-center gap-2">
                <Avatar size={32} name={user.name} src={user.avatar?.url} />
                <span className="hidden sm:inline text-sm font-medium">{user.name.split(' ')[0]}</span>
              </Link>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="btn-ghost">
                  Log in
                </Link>
                <Link to="/register" className="btn-primary">
                  Get started
                </Link>
              </div>
            )}
            <button
              onClick={() => setOpen((v) => !v)}
              className="md:hidden grid h-9 w-9 place-items-center rounded-xl ring-1 ring-slate-200 dark:ring-slate-700"
              aria-label="Menu"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {open && (
          <div className="md:hidden border-t border-slate-200/70 dark:border-slate-800 px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {item.label}
              </NavLink>
            ))}
            {!user && (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link to="/login" className="btn-secondary">
                  Log in
                </Link>
                <Link to="/register" className="btn-primary">
                  Get started
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/70 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
        <div className="container-page grid gap-8 py-12 md:grid-cols-4">
          <div className="space-y-3">
            <Logo />
            <p className="text-sm text-slate-500 max-w-xs">
              StudyPath helps learners and educators meet — anywhere, anytime, on any device.
            </p>
          </div>
          <FooterCol title="Platform" links={[['Courses', '/courses'], ['Teach', '/register'], ['Pricing', '/']]} />
          <FooterCol
            title="Company"
            links={[['About', '/'], ['Careers', '/'], ['Contact', '/']]}
          />
          <FooterCol
            title="Legal"
            links={[['Terms', '/'], ['Privacy', '/'], ['Refunds', '/']]}
          />
        </div>
        <div className="border-t border-slate-200/70 dark:border-slate-800 py-4">
          <div className="container-page flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} StudyPath. All rights reserved.</span>
            <span>Made with ♥ for modern learners.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FooterCol = ({ title, links }) => (
  <div>
    <h4 className="mb-3 text-sm font-semibold">{title}</h4>
    <ul className="space-y-2 text-sm text-slate-500">
      {links.map(([label, to]) => (
        <li key={label}>
          <Link to={to} className="hover:text-slate-900 dark:hover:text-white">
            {label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);
