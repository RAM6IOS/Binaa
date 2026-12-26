import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  FolderOpen,
  LayoutDashboard,
  Menu,
  Receipt,
  Ruler,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useBinaa } from '../context/BinaaContext';
import type { RouteId, UserRole } from '../types';

interface NavItem {
  id: RouteId;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
  { id: 'projects', label: 'المشاريع', icon: Building2 },
  { id: 'planning', label: 'التخطيط', icon: CalendarDays },
  { id: 'daily-reports', label: 'التقارير اليومية', icon: ClipboardList },
  { id: 'metres', label: 'الكميات — Métrés', icon: Ruler },
  { id: 'attachements', label: 'كشوفات الأشغال', icon: ClipboardCheck },
  { id: 'situations', label: 'وضعيات الأشغال', icon: Receipt },
  { id: 'resources', label: 'الموارد', icon: Users },
  { id: 'documents', label: 'الوثائق', icon: FolderOpen },
];

const ROLES: { value: UserRole; label: string }[] = [
  { value: 'مهندس موقع — Ingénieur', label: 'مهندس موقع (Ingénieur)' },
  { value: 'مسير أشغال — Conducteur', label: 'مسير أشغال (Conducteur)' },
  { value: 'مقاول — Entrepreneur', label: 'مقاول (Entrepreneur)' },
];

interface AppShellProps {
  title: React.ReactNode;
  subtitle?: string;
  headerRight?: React.ReactNode;
  showSearchAndProfile?: boolean;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  title,
  subtitle,
  headerRight,
  showSearchAndProfile = false,
  children,
}) => {
  const {
    route,
    navigate,
    role,
    setRole,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    projects,
    reports,
  } = useBinaa();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const isNavActive = (id: RouteId) => {
    if (route === id) return true;
    if (id === 'projects' && route === 'project-details') return true;
    if (id === 'daily-reports' && route === 'create-daily-report') return true;
    return false;
  };

  const trimmed = searchQuery.trim().toLowerCase();
  const matchedProjects = trimmed
    ? projects.filter((p) => `${p.name} ${p.ref} ${p.location} ${p.owner}`.toLowerCase().includes(trimmed))
    : [];
  const matchedReports = trimmed
    ? reports.filter((r) => `${r.ref} ${r.projectName} ${r.activityTitle}`.toLowerCase().includes(trimmed))
    : [];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Right-side RTL Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 shrink-0 bg-primary text-on-primary flex-col justify-between min-h-screen sticky top-0 h-screen border-l border-outline-variant">
        <div className="overflow-y-auto">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="w-full text-right px-6 py-5 border-b border-on-primary/15 flex items-center gap-3 hover:bg-on-primary/5 cursor-pointer"
          >
            <div
              className="w-9 h-9 rounded bg-accent text-on-accent flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 10h.01M15 10h.01" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="font-headline text-[16px] font-semibold text-on-primary leading-tight whitespace-nowrap">
                بناء — Binaa
              </div>
              <div className="font-body text-[12px] text-on-primary/70 truncate">إدارة مشاريع البناء</div>
            </div>
          </button>

          <nav className="p-4 flex flex-col gap-1" aria-label="القائمة الرئيسية">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded font-label text-[14px] font-medium whitespace-nowrap cursor-pointer text-right ${
                    active
                      ? 'bg-on-primary/10 text-on-primary border-r-4 border-accent'
                      : 'text-on-primary/80 hover:bg-on-primary/10 hover:text-on-primary border-r-4 border-transparent'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-on-primary/15 shrink-0">
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-8 h-8 rounded-full bg-olive text-on-primary flex items-center justify-center font-label text-[12px] font-medium shrink-0">
              ك.ب
            </div>
            <div className="min-w-0">
              <div className="font-label text-[12px] font-medium text-on-primary truncate">م. كريم بن علي</div>
              <div className="font-body text-[12px] text-on-primary/70 truncate">{role}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-surface-container border-b border-outline-variant px-4 lg:px-6 py-4 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="فتح القائمة"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="font-headline text-[20px] font-semibold text-on-surface leading-tight truncate">
                {title}
              </div>
              {subtitle && (
                <p className="font-body text-[12px] text-on-surface-variant hidden sm:block truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showSearchAndProfile && (
              <>
                {/* Global Search */}
                <div ref={searchRef} className="relative hidden md:block">
                  <Search className="w-4 h-4 text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    onFocus={() => setSearchOpen(true)}
                    placeholder="بحث في المشاريع والتقارير..."
                    className="w-64 pr-9 pl-4 py-1.5 rounded bg-surface-container-low text-on-surface placeholder:text-on-surface-variant border border-outline-variant focus:border-primary font-body text-[13px]"
                  />
                  {searchOpen && trimmed.length > 0 && (
                    <div className="absolute left-0 right-0 mt-2 bg-surface-container border border-outline-variant rounded-md shadow-lg p-3 z-30 max-h-72 overflow-y-auto">
                      {matchedProjects.length === 0 && matchedReports.length === 0 ? (
                        <div className="text-[12px] text-on-surface-variant py-2 text-center">
                          لا توجد نتائج مطابقة
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          {matchedProjects.length > 0 && (
                            <div>
                              <div className="text-[11px] font-medium text-on-surface-variant mb-1">
                                المشاريع
                              </div>
                              {matchedProjects.map((p) => (
                                <button
                                  key={p.id}
                                  type="button"
                                  onClick={() => {
                                    navigate('project-details', p.id);
                                    setSearchOpen(false);
                                    setSearchQuery('');
                                  }}
                                  className="w-full text-right px-2 py-1.5 rounded hover:bg-surface-container-low text-[13px] flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <span className="truncate">{p.name}</span>
                                  <span className="font-mono text-[11px] text-on-surface-variant shrink-0">
                                    {p.ref}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                          {matchedReports.length > 0 && (
                            <div className="pt-1 border-t border-outline-variant">
                              <div className="text-[11px] font-medium text-on-surface-variant mb-1">
                                التقارير اليومية
                              </div>
                              {matchedReports.map((r) => (
                                <button
                                  key={r.id}
                                  type="button"
                                  onClick={() => {
                                    navigate('daily-reports');
                                    setSearchOpen(false);
                                    setSearchQuery('');
                                  }}
                                  className="w-full text-right px-2 py-1.5 rounded hover:bg-surface-container-low text-[13px] flex items-center justify-between gap-2 cursor-pointer"
                                >
                                  <span className="truncate">{r.activityTitle}</span>
                                  <span className="font-mono text-[11px] text-on-surface-variant shrink-0">
                                    {r.ref}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Notifications Popover */}
                <div ref={notifRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((v) => !v);
                      setProfileOpen(false);
                    }}
                    aria-label="الإشعارات"
                    className="relative inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-low cursor-pointer"
                  >
                    <Bell className="w-[18px] h-[18px]" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1.5 -left-1.5 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-accent text-on-accent font-mono text-[11px] font-medium tabular-nums">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute left-0 mt-2 w-80 bg-surface-container border border-outline-variant rounded-md shadow-lg p-4 z-30">
                      <div className="flex items-center justify-between pb-2 border-b border-outline-variant mb-3">
                        <span className="font-title text-[14px] font-semibold text-on-surface">
                          التنبيهات الهندسية
                        </span>
                        {unreadCount > 0 ? (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="font-label text-[12px] text-secondary hover:underline cursor-pointer"
                          >
                            تحديد كمقروءة ({unreadCount})
                          </button>
                        ) : (
                          <span className="font-mono text-[11px] text-on-surface-variant">مقروءة</span>
                        )}
                      </div>
                      <ul className="flex flex-col gap-2">
                        {notifications.slice(0, 5).map((n) => (
                          <li key={n.id}>
                            <button
                              type="button"
                              onClick={() => {
                                markNotificationRead(n.id);
                                navigate(n.route, n.projectId);
                                setNotifOpen(false);
                              }}
                              className={`w-full text-right text-[12px] py-1.5 pr-2.5 rounded-sm border-r-2 hover:bg-surface-container-low cursor-pointer ${
                                n.tone === 'accent'
                                  ? 'border-accent'
                                  : n.tone === 'secondary'
                                  ? 'border-secondary'
                                  : 'border-outline-variant'
                              } ${n.read ? 'text-on-surface-variant' : 'text-on-surface font-medium'}`}
                            >
                              {n.text}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Profile / Role Switcher */}
                <div ref={profileRef} className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen((v) => !v);
                      setNotifOpen(false);
                    }}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-outline-variant bg-surface-container hover:bg-surface-container-low cursor-pointer"
                  >
                    <span className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-[12px] font-medium shrink-0">
                      ك
                    </span>
                    <span className="hidden sm:inline font-label text-[12px] font-medium text-on-surface whitespace-nowrap">
                      كريم بن علي
                    </span>
                    <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0" />
                  </button>
                  {profileOpen && (
                    <div className="absolute left-0 mt-2 w-60 bg-surface-container border border-outline-variant rounded-md shadow-lg p-2 z-30">
                      <div className="px-2 py-2 border-b border-outline-variant mb-1">
                        <div className="font-title text-[13px] font-semibold text-on-surface">
                          تبديل زاوية العرض
                        </div>
                        <div className="font-body text-[12px] text-on-surface-variant">
                          واجهة موحدة لجميع الأدوار
                        </div>
                      </div>
                      {ROLES.map((r) => (
                        <button
                          key={r.value}
                          type="button"
                          onClick={() => {
                            setRole(r.value);
                            setProfileOpen(false);
                          }}
                          className={`w-full text-right px-3 py-2 rounded font-body text-[12px] hover:bg-surface-container-low cursor-pointer ${
                            role === r.value
                              ? 'bg-secondary-container text-on-secondary-container font-medium'
                              : 'text-on-surface'
                          }`}
                        >
                          {r.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
            {headerRight}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="القائمة الرئيسية"
        >
          <div
            className="flex-1 bg-primary/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="w-72 bg-primary text-on-primary h-full flex flex-col justify-between shadow-2xl border-l border-outline-variant">
            <div className="overflow-y-auto">
              <div className="px-5 py-5 border-b border-on-primary/15 flex items-center justify-between">
                <span className="font-headline text-[16px] font-semibold text-on-primary">
                  بناء — Binaa
                </span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="w-8 h-8 rounded flex items-center justify-center text-on-primary hover:bg-on-primary/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="p-4 flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isNavActive(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        navigate(item.id);
                        setDrawerOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-2.5 rounded font-label text-[14px] font-medium text-right cursor-pointer ${
                        active
                          ? 'bg-on-primary/10 text-on-primary border-r-4 border-accent'
                          : 'text-on-primary/80 hover:bg-on-primary/10'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px] shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <div className="p-4 border-t border-on-primary/15 text-[12px] text-on-primary/70">
              م. كريم بن علي · {role}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
