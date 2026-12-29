"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

const MAIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: 'fa-chart-pie' },
  { to: '/', label: 'Public Site', icon: 'fa-house' },
];

const MGMT_LINKS = [
  { to: '/admin/approvals', label: 'Question Approvals', icon: 'fa-clipboard-check' },
  { to: '/admin/resources', label: 'Study Resources', icon: 'fa-folder-open' },
  { to: '/submit-question', label: 'Submit Question', icon: 'fa-cloud-arrow-up' },
];

const ROUTE_META = {
  '/admin': {
    title: 'Dashboard',
    breadcrumb: 'ClassMate Pro › Admin › Dashboard',
    showNotification: true,
  },
  '/admin/approvals': {
    title: 'Question Approvals',
    breadcrumb: 'ClassMate Pro › Admin › Approvals',
    showNotification: false,
  },
  '/admin/resources': {
    title: 'Study Resources',
    breadcrumb: 'ClassMate Pro › Admin › Resources',
    showNotification: false,
  },
};

export default function AdminLayout({ children }) {
  const { currentUser, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const meta = ROUTE_META[pathname] || ROUTE_META['/admin'];

  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('click', handleOutside);
    return () => {
      document.removeEventListener('click', handleOutside);
    };
  }, []);

  const handleToggle = () => {
    if (window.innerWidth < 1024) {
      setMobileOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  const handleSignOut = async (e) => {
    e.preventDefault();
    setProfileOpen(false);
    await logout();
    router.push('/login');
  };

  const adminEmail = currentUser?.email || 'admin_classmate@gmail.com';

  return (
    <div className="min-h-screen bg-slate-50 text-zinc-900">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-obsidian-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Clean Professional Light Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200/90 bg-white text-slate-600 transition-all duration-200 ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-64'
        } ${mobileOpen ? 'w-64 translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Edge-mounted Collapse / Expand Toggle (Desktop) */}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3.5 top-5 z-50 hidden h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-all hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 lg:flex"
        >
          <i
            className={`fas fa-chevron-left text-[10px] transition-transform duration-200 ${
              collapsed ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Brand Logo -> Navigates to Home Page */}
        <Link
          href="/"
          title="Back to Home Page"
          className={`flex h-16 items-center border-b border-slate-100 px-4 transition-colors hover:bg-slate-50/70 ${
            collapsed ? 'lg:justify-center lg:px-0' : 'gap-3'
          }`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
            <i className="fas fa-graduation-cap text-sm" />
          </span>
          <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
            <p className="truncate text-sm font-extrabold tracking-tight text-zinc-900">
              <span className="inline-flex items-center gap-1.5">
                <span>
                  Class<span className="text-blue-600">Mate</span>
                </span>
                <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-blue-700">
                  Pro
                </span>
              </span>
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Admin Console
            </p>
          </div>
        </Link>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          <div>
            <p
              className={`mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 ${
                collapsed ? 'lg:hidden' : ''
              }`}
            >
              Main
            </p>
            <div className="space-y-1.5">
              {MAIN_LINKS.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    href={item.to}
                    title={item.label}
                    className={`group flex items-center rounded-xl px-2.5 py-2 text-sm font-medium transition-all ${
                      collapsed ? 'lg:justify-center lg:px-0' : 'gap-3'
                    } ${
                      active
                        ? 'bg-blue-50/90 font-semibold text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-zinc-900'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all ${
                        active
                          ? 'bg-gradient-to-br from-blue-500 to-cyan-500 text-white'
                          : 'bg-slate-100 text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600'
                      }`}
                    >
                      <i className={`fas ${item.icon} text-xs`} />
                    </span>
                    <span className={`truncate transition-transform group-hover:translate-x-0.5 ${collapsed ? 'lg:hidden' : ''}`}>
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <p
              className={`mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 ${
                collapsed ? 'lg:hidden' : ''
              }`}
            >
              Management
            </p>
            <div className="space-y-1.5">
              {MGMT_LINKS.map((item) => {
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    href={item.to}
                    title={item.label}
                    className={`group flex items-center rounded-xl px-2.5 py-2 text-sm font-medium transition-all ${
                      collapsed ? 'lg:justify-center lg:px-0' : 'gap-3'
                    } ${
                      active
                        ? 'bg-blue-50/90 font-semibold text-blue-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-zinc-900'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all ${
                        active
                          ? 'bg-gradient-to-br from-blue-500 to-cyan-500 text-white'
                          : 'bg-slate-100 text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600'
                      }`}
                    >
                      <i className={`fas ${item.icon} text-xs`} />
                    </span>
                    <span className={`truncate transition-transform group-hover:translate-x-0.5 ${collapsed ? 'lg:hidden' : ''}`}>
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="border-t border-slate-100 p-3">
          {collapsed ? (
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign Out"
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              <i className="fas fa-arrow-right-from-bracket text-xs" />
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-xs text-white">
                  <i className="fas fa-user-shield" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-zinc-900">Admin</p>
                  <p className="truncate text-[10px] text-slate-500">{adminEmail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign Out"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-500 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              >
                <i className="fas fa-arrow-right-from-bracket text-xs" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Content Area */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-200 ${
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'
        }`}
      >
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggle}
              title="Open menu"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-blue-300 hover:text-blue-600 lg:hidden"
            >
              <i className="fas fa-bars text-sm" />
            </button>
            <div>
              <h1 className="text-base font-bold tracking-tight text-zinc-900 sm:text-lg">
                {meta.title}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">{meta.breadcrumb}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {meta.showNotification && (
              <button
                type="button"
                title="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-blue-300 hover:text-blue-600"
              >
                <i className="fas fa-bell text-sm" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
              </button>
            )}

            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setProfileOpen((prev) => !prev);
                }}
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 pr-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 text-xs text-white">
                  <i className="fas fa-user-shield text-[10px]" />
                </span>
                <span className="hidden text-xs font-semibold sm:inline">Admin</span>
                <i
                  className={`fas fa-chevron-down text-[10px] text-slate-400 transition-transform ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {profileOpen && (
                <div className="animate-fade-up absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-2">
                  <div className="rounded-xl bg-obsidian-950 p-3 text-white">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-xs text-white">
                        <i className="fas fa-user-shield" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-xs font-bold text-white">Administrator</p>
                          <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-cyan-300">
                            Pro
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-slate-400">{adminEmail}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 space-y-1">
                    {[
                      { to: '/admin', label: 'Dashboard Overview', icon: 'fa-chart-pie' },
                      { to: '/admin/approvals', label: 'Question Approvals', icon: 'fa-clipboard-check' },
                      { to: '/admin/resources', label: 'Study Resources', icon: 'fa-folder-open' },
                      { to: '/', label: 'Go to Public Site', icon: 'fa-house' },
                    ].map((item) => (
                      <Link
                        key={item.to}
                        href={item.to}
                        onClick={() => setProfileOpen(false)}
                        className="group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-blue-50/70 hover:text-blue-700"
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors group-hover:bg-blue-100 group-hover:text-blue-600">
                            <i className={`fas ${item.icon} text-[11px]`} />
                          </span>
                          <span>{item.label}</span>
                        </span>
                        <i className="fas fa-chevron-right text-[9px] text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-500" />
                      </Link>
                    ))}
                  </div>

                  <div className="my-2 h-px bg-slate-100" />

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <i className="fas fa-arrow-right-from-bracket text-[11px]" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
