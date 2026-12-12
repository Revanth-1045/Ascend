import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PieChart,
  PlusCircle,
  Search,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLE_NAV = {
  student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/jobs', label: 'Browse Jobs', icon: Search },
    { to: '/student/applications', label: 'My Applications', icon: FileText },
    { to: '/student/profile', label: 'My Profile', icon: UserCircle },
    { to: '/student/notifications', label: 'Notifications', icon: Bell },
  ],
  recruiter: [
    { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/recruiter/company', label: 'Company Profile', icon: Building2 },
    { to: '/recruiter/jobs', label: 'Manage Jobs', icon: Briefcase },
    { to: '/recruiter/jobs/new', label: 'Create Job', icon: PlusCircle },
    { to: '/recruiter/applicants', label: 'Applicants', icon: Users },
    { to: '/recruiter/interviews', label: 'Interviews', icon: CalendarClock },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/students', label: 'Manage Students', icon: Users },
    { to: '/admin/recruiters', label: 'Manage Recruiters', icon: Building2 },
    { to: '/admin/jobs', label: 'Manage Jobs', icon: Briefcase },
    { to: '/admin/applications', label: 'Manage Applications', icon: FileText },
    { to: '/admin/analytics', label: 'Platform Analytics', icon: PieChart },
  ],
};

export default function DashboardLayout() {
  const { user, logout, unreadCount } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = ROLE_NAV[user?.role] || [];
  const notificationsPath =
    user?.role === 'student' ? '/student/notifications' : '/notifications';
  const settingsPath = '/account/settings';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#111622] text-slate-300">
      <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-navy-600 to-navy-800 text-white shadow-sm ring-1 ring-white/15 transition-transform duration-200 group-hover:scale-105">
            <BriefcaseBusiness className="h-4 w-4" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">
            Hire<span className="text-sky-400">Track</span>
          </span>
        </Link>
        <button
          type="button"
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 py-3.5">
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.04] px-3.5 py-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold capitalize text-slate-100">
            <ShieldCheck className="h-4 w-4 text-sky-400" />
            {user?.role} Portal
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => {
                const active =
                  item.to === '/recruiter/jobs'
                    ? isActive && !pathname.startsWith('/recruiter/jobs/new')
                    : isActive;
                return `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  active
                    ? 'bg-white/[0.11] text-white shadow-xs ring-1 ring-white/10'
                    : 'text-slate-400 hover:translate-x-0.5 hover:bg-white/[0.05] hover:text-slate-100'
                }`;
              }}
            >
              {({ isActive }) => {
                const active =
                  item.to === '/recruiter/jobs'
                    ? isActive && !pathname.startsWith('/recruiter/jobs/new')
                    : isActive;
                return (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon className={`h-4 w-4 ${active ? 'text-sky-400' : ''}`} />
                      {item.label}
                    </span>
                    {item.label === 'Notifications' && unreadCount > 0 && (
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-xs font-semibold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </>
                );
              }}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/[0.08] p-3 space-y-1">
        <NavLink
          to={settingsPath}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-white/[0.11] text-white ring-1 ring-white/10'
                : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
            }`
          }
        >
          <Settings className="h-4 w-4" />
          Account & Security
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-rose-400/90 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#f7f8fa]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800/80 bg-[#111622] lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 animate-slide-in-left bg-[#111622] shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-slate-500">
                Welcome back,{' '}
                <span className="font-semibold text-slate-900">{user?.name}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={notificationsPath}
              className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>

            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/80 px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-800 text-xs font-semibold text-white shadow-xs">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold text-slate-900 leading-tight">
                  {user?.name}
                </p>
                <p className="text-[11px] capitalize text-slate-500 leading-tight">
                  {user?.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div key={pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
