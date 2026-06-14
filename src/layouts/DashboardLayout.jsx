import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Heart,
  User,
  GraduationCap,
  LogOut,
  Bell,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Logo } from '../components/Logo';
import { ThemeToggle } from '../components/ThemeToggle';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../hooks/useAuth';
import { api } from '../lib/api';
import { useAuthStore } from '../store/auth';

const studentNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/my-learning', label: 'My learning', icon: BookOpen },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/profile', label: 'Profile', icon: User },
];

const teacherNav = [
  { to: '/teacher', label: 'Overview', icon: LayoutDashboard },
  { to: '/teacher/courses', label: 'My courses', icon: BookOpen },
  { to: '/profile', label: 'Profile', icon: User },
];

export const DashboardLayout = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const nav = user?.role === 'teacher' || user?.role === 'admin' ? teacherNav : studentNav;

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      /* ignore */
    }
    useAuthStore.getState().clear();
    toast.success('Signed out');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-transparent">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/50 dark:backdrop-blur-xl transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 h-16">
          <Logo to={user?.role === 'teacher' ? '/teacher' : '/dashboard'} />
          <button onClick={() => setOpen(false)} className="lg:hidden">
            <X className="h-4 w-4" />
          </button>
        </div>
        <nav className="p-3 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard' || to === '/teacher'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
          {user?.role === 'student' && (
            <NavLink
              to="/teacher"
              className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <GraduationCap className="h-4 w-4" />
              Become an instructor
            </NavLink>
          )}
        </nav>
        <div className="absolute bottom-4 left-3 right-3">
          <button
            onClick={logout}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 dark:border-white/10 bg-white/80 dark:bg-slate-950/40 backdrop-blur-xl px-4 sm:px-6">
          <button onClick={() => setOpen(true)} className="lg:hidden">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1 max-w-xl mx-4 hidden sm:block">
            <input className="input" placeholder="Search courses, lectures, notes…" />
          </div>
          <div className="flex items-center gap-3">
            <button className="grid h-9 w-9 place-items-center rounded-xl ring-1 ring-slate-200 dark:ring-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800">
              <Bell className="h-4 w-4" />
            </button>
            <ThemeToggle />
            <div className="flex items-center gap-2">
              <Avatar size={32} name={user?.name} src={user?.avatar?.url} />
              <div className="hidden sm:block leading-tight">
                <div className="text-sm font-semibold">{user?.name}</div>
                <div className="text-[11px] capitalize text-slate-500">{user?.role}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
