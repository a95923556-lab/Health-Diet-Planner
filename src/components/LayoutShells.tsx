import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Camera,
  ChefHat,
  CreditCard,
  Database,
  Download,
  Droplets,
  Globe,
  House,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  MessageSquare,
  MoreHorizontal,
  Settings,
  Shield,
  ShoppingBasket,
  Sliders,
  Sparkles,
  Stethoscope,
  TrendingUp,
  UserCheck,
  Users,
  UtensilsCrossed,
  WifiOff,
  X,
} from 'lucide-react';
import { BrandMark, BrandWordmark } from './BrandMark';
import { useI18n } from '../i18n/I18nContext';
import { useAppState } from '../context/AppStateContext';
import { useTheme } from '../context/ThemeContext';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';
import { Badge, Button } from './UI';

function GlobalStatusBanners() {
  const isOnline = useOnlineStatus();
  const { state, setPwaPreview } = useAppState();
  const { t } = useI18n();
  const showOffline = !isOnline || state.pwaOfflinePreview;
  const showUpdate = state.pwaUpdatePreview;

  if (!showOffline && !showUpdate) return null;

  return (
    <div className="space-y-0">
      {showOffline && (
        <div className="flex items-center justify-center gap-2 bg-[#FDF5E7] border-b border-[#EED9B4] px-4 py-2 text-xs font-medium text-[#7D4F09]">
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          <span>{t('common.offlineBanner')}</span>
        </div>
      )}
      {showUpdate && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#E7F4ED] border-b border-[#CBE5D6] px-4 py-2 text-xs text-[#104B38]">
          <span className="font-medium">
            {t('common.updateAvailable')} — Reload to apply the latest meal planner updates.
          </span>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => setPwaPreview(state.pwaOfflinePreview, false)}>
              {t('common.later')}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setPwaPreview(false, false);
                window.location.reload();
              }}
            >
              {t('common.updateNow')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export function LanguageToggleButton({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useI18n();
  const { updatePreferences } = useAppState();
  const next = language === 'en' ? 'ur' : 'en';

  return (
    <button
      type="button"
      onClick={() => {
        setLanguage(next);
        updatePreferences({ language: next });
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E1E9E3] bg-white px-2.5 py-1.5 text-xs font-medium text-[#192820] hover:bg-[#EEF3EF] whitespace-nowrap shrink-0 cursor-pointer"
      aria-label={`Switch language to ${next === 'ur' ? 'Urdu' : 'English'}`}
    >
      <Globe className="h-3.5 w-3.5 text-[#176B4D]" />
      {compact ? (language === 'en' ? 'اردو' : 'EN') : language === 'en' ? 'EN · اردو' : 'اردو · EN'}
    </button>
  );
}

export function HomeButton() {
  return (
    <Link
      to="/"
      aria-label="Go to home page"
      title="Home"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E1E9E3] bg-white text-[#176B4D] transition-all hover:bg-[#EEF3EF] hover:-translate-y-0.5"
    >
      <House className="h-4 w-4" />
    </Link>
  );
}

export function ThemeToggleButton({ compact = true }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E1E9E3] bg-white text-[#192820] hover:bg-[#EEF3EF] transition-all ${compact ? 'h-9 w-9 shrink-0' : 'px-3 py-2 text-xs font-medium'}`}
    >
      {isDark ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-[#176B4D]" />}
      {!compact && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}

export function PublicHeader() {
  const { t } = useI18n();
  const { state } = useAppState();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <GlobalStatusBanners />
      <header className="sticky top-0 z-40 border-b border-[#E1E9E3] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0">
            <BrandWordmark />
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            <a href="/#features" className="text-sm font-medium text-[#58665E] hover:text-[#192820] whitespace-nowrap">
              {t('nav.features')}
            </a>
            <NavLink
              to="/recipes"
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap ${isActive ? 'text-[#176B4D]' : 'text-[#58665E] hover:text-[#192820]'}`
              }
            >
              {t('nav.recipes')}
            </NavLink>
            <NavLink
              to="/nutritionists"
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap ${isActive ? 'text-[#176B4D]' : 'text-[#58665E] hover:text-[#192820]'}`
              }
            >
              {t('nav.nutritionists')}
            </NavLink>
            <a href="/#faq" className="text-sm font-medium text-[#58665E] hover:text-[#192820] whitespace-nowrap">
              {t('nav.faq')}
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <HomeButton />
            <ThemeToggleButton />
            <LanguageToggleButton compact />
            {state.isAuthenticated ? (
              <Link to="/app">
                <Button size="sm">{t('nav.dashboard')}</Button>
              </Link>
            ) : (
              <>
                <Link to="/auth">
                  <Button variant="ghost" size="sm">
                    {t('nav.signIn')}
                  </Button>
                </Link>
                <Link to="/auth?mode=signup">
                  <Button size="sm">{t('nav.getStarted')}</Button>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <HomeButton />
            <ThemeToggleButton />
            <LanguageToggleButton compact />
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="rounded-lg border border-[#E1E9E3] p-2 text-[#192820]"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-[#E1E9E3] bg-white px-4 py-4 md:hidden space-y-2">
            <Link to="/recipes" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-[#192820] hover:bg-[#EEF3EF]">
              {t('nav.recipes')}
            </Link>
            <Link to="/nutritionists" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-[#192820] hover:bg-[#EEF3EF]">
              {t('nav.nutritionists')}
            </Link>
            <Link to="/app/pwa" onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium text-[#192820] hover:bg-[#EEF3EF]">
              {t('nav.pwa')}
            </Link>
            <div className="pt-2 flex gap-2">
              <Link to="/auth" className="flex-1" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" className="w-full" size="sm">{t('nav.signIn')}</Button>
              </Link>
              <Link to="/app" className="flex-1" onClick={() => setMenuOpen(false)}>
                <Button className="w-full" size="sm">{t('nav.dashboard')}</Button>
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export function PublicFooter() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-[#E1E9E3] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandWordmark />
            <p className="mt-3 max-w-md text-xs leading-relaxed text-[#58665E]">
              {t('footer.disclaimer')}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#58665E]">Explore</p>
            <ul className="mt-3 space-y-2 text-sm text-[#192820]">
              <li><Link to="/recipes" className="hover:text-[#176B4D]">Global Recipes</Link></li>
              <li><Link to="/nutritionists" className="hover:text-[#176B4D]">Nutritionist Directory</Link></li>
              <li><Link to="/app/pwa" className="hover:text-[#176B4D]">Install & Offline PWA</Link></li>
              <li><Link to="/app/help" className="hover:text-[#176B4D]">Help Center</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#58665E]">Workspaces (Demo)</p>
            <ul className="mt-3 space-y-2 text-sm text-[#192820]">
              <li><Link to="/app" className="hover:text-[#176B4D]">User App</Link></li>
              <li><Link to="/nutritionist" className="hover:text-[#176B4D]">Nutritionist Workspace</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E1E9E3] pt-6 text-xs text-[#58665E]">
          <span>© 2026 Health Diet Planner. All nutrition figures are estimates.</span>
          <LanguageToggleButton />
        </div>
      </div>
    </footer>
  );
}

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const { state } = useAppState();
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const unreadCount = state.notifications.filter((n) => !n.is_read).length;

  const sidebarItems = [
    { to: '/app', label: t('nav.dashboard'), icon: LayoutDashboard, exact: true },
    { to: '/app/diet-plans/create', label: 'AI Plan Builder', icon: Sparkles },
    { to: `/app/diet-plans/${state.activePlan.id}`, label: t('nav.dietPlan'), icon: UtensilsCrossed },
    { to: '/app/meal-planner', label: t('nav.mealPlanner'), icon: CalendarDays },
    { to: '/recipes', label: t('nav.recipes'), icon: BookOpen },
    { to: '/app/ai-recipes', label: t('nav.aiRecipes'), icon: ChefHat },
    { to: '/app/foods', label: t('nav.foodDatabase'), icon: Database },
    { to: '/app/food-scanner', label: t('nav.foodScanner'), icon: Camera },
    { to: '/app/diary', label: t('nav.diary'), icon: Activity },
    { to: '/app/progress', label: t('nav.progress'), icon: TrendingUp },
    { to: '/app/hydration', label: t('nav.hydration'), icon: Droplets },
    { to: '/app/grocery-list', label: t('nav.groceryList'), icon: ShoppingBasket },
    { to: '/app/assistant', label: t('nav.assistant'), icon: MessageSquare },
    { to: '/nutritionists', label: t('nav.nutritionists'), icon: Stethoscope },
  ];

  const bottomItems = [
    { to: '/app', label: t('nav.dashboard'), icon: LayoutDashboard, exact: true },
    { to: '/app/meal-planner', label: 'Planner', icon: CalendarDays },
    { to: '/app/diary', label: 'Diary', icon: Activity },
    { to: '/app/hydration', label: 'Water', icon: Droplets },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col">
      <GlobalStatusBanners />
      {state.cloudSyncWarning && <div role="alert" className="mx-4 mt-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900">{state.cloudSyncWarning}</div>}
      <div className="flex flex-1">
        {/* Desktop 248px sidebar */}
        <aside className="hidden lg:flex w-[248px] shrink-0 flex-col border-e border-[#E1E9E3] bg-white sticky top-0 h-screen overflow-y-auto">
          <div className="flex h-16 items-center px-5 border-b border-[#E1E9E3] shrink-0">
            <Link to="/">
              <BrandWordmark />
            </Link>
          </div>
          <nav aria-label="App navigation" className="flex-1 p-3 space-y-0.5">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#E7F4ED] text-[#104B38]'
                        : 'text-[#58665E] hover:bg-[#EEF3EF] hover:text-[#192820]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
          <div className="border-t border-[#E1E9E3] p-3 space-y-1">
            <NavLink to="/app/membership" className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium ${isActive ? 'bg-[#E7F4ED] text-[#104B38]' : 'text-[#58665E] hover:bg-[#EEF3EF]'}`}>
              <CreditCard className="h-4 w-4 shrink-0" />
              <span>{t('nav.membership')}</span>
            </NavLink>
            <NavLink to="/app/pwa" className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium ${isActive ? 'bg-[#E7F4ED] text-[#104B38]' : 'text-[#58665E] hover:bg-[#EEF3EF]'}`}>
              <Download className="h-4 w-4 shrink-0" />
              <span>{t('nav.pwa')}</span>
            </NavLink>
            <NavLink to="/app/settings" className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium ${isActive ? 'bg-[#E7F4ED] text-[#104B38]' : 'text-[#58665E] hover:bg-[#EEF3EF]'}`}>
              <Settings className="h-4 w-4 shrink-0" />
              <span>{t('nav.settings')}</span>
            </NavLink>
            <div className="pt-2 border-t border-[#E1E9E3] mt-2 flex items-center justify-between gap-2 px-2">
              <Link to="/nutritionist" className="text-[11px] font-medium text-[#176B4D] hover:underline">
                RD View
              </Link>
            </div>
          </div>
        </aside>

        {/* Main viewport */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-[#E1E9E3] bg-white px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <Link to="/app" className="lg:hidden shrink-0">
                <BrandMark size={28} />
              </Link>
              <div className="min-w-0">
                <h1 className="font-display text-lg font-bold text-[#192820] truncate sm:text-xl">
                  {title}
                </h1>
                {subtitle && <p className="text-xs text-[#58665E] truncate">{subtitle}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {isInstallable && !isInstalled && (
                <Button size="sm" variant="secondary" onClick={install} className="hidden sm:inline-flex">
                  <Download className="h-3.5 w-3.5" />
                  {t('common.installApp')}
                </Button>
              )}
              {actions}
              <HomeButton />
              <ThemeToggleButton />
              <LanguageToggleButton compact />
              <Link
                to="/app/help"
                aria-label="Notifications and Help"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#E1E9E3] bg-white text-[#58665E] hover:bg-[#EEF3EF]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#176B4D] px-1 text-[10px] font-semibold text-white">
                    {unreadCount}
                  </span>
                )}
              </Link>
              <Link
                to="/app/settings"
                aria-label="Account settings"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#192820] text-xs font-semibold text-white shrink-0"
              >
                {state.userName
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-[#E1E9E3] bg-white lg:hidden"
      >
        {bottomItems.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? location.pathname === item.to
            : location.pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium ${
                active ? 'text-[#176B4D]' : 'text-[#58665E]'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium text-[#58665E]"
        >
          <MoreHorizontal className="h-5 w-5" />
          <span>{t('nav.more')}</span>
        </button>
      </nav>

      {/* Mobile More sheet */}
      {moreOpen && (
        <div className="fixed inset-0 z-50 bg-[#192820]/40 lg:hidden flex items-end" onClick={() => setMoreOpen(false)}>
          <div
            className="w-full rounded-t-3xl bg-white p-5 max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-[#192820]">All App Sections</h2>
              <button type="button" onClick={() => setMoreOpen(false)} aria-label="Close menu" className="p-1.5 rounded-lg hover:bg-[#EEF3EF]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[...sidebarItems, { to: '/app/settings', label: t('nav.settings'), icon: Settings }, { to: '/app/membership', label: t('nav.membership'), icon: CreditCard }, { to: '/app/help', label: t('nav.help'), icon: HelpCircle }, { to: '/app/pwa', label: t('nav.pwa'), icon: Download }, { to: '/nutritionist', label: 'RD Workspace', icon: UserCheck }].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMoreOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl border border-[#E1E9E3] p-3 text-xs font-medium text-[#192820] hover:bg-[#EEF3EF]"
                  >
                    <Icon className="h-4 w-4 text-[#176B4D] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminShell({
  title,
  badgeText = 'Sample Demo Data',
  headerSlot,
  children,
}: {
  title: string;
  badgeText?: string;
  headerSlot?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();

  const items = [
    { to: '/admin', label: t('nav.overview'), icon: LayoutDashboard, exact: true },
    { to: '/admin/users', label: t('nav.usersRoles'), icon: Users },
    { to: '/admin/catalog', label: t('nav.catalog'), icon: Database },
    { to: '/admin/ai-analytics', label: t('nav.aiAnalytics'), icon: BarChart3 },
    { to: '/admin/settings', label: t('nav.systemSettings'), icon: Sliders },
    { to: '/admin/recipes', label: 'Add Recipes', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col">
      <GlobalStatusBanners />
      <div className="flex flex-1">
        <aside className="hidden lg:flex w-[248px] shrink-0 flex-col border-e border-[#E1E9E3] bg-white sticky top-0 h-screen">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E1E9E3]">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#192820] text-white shrink-0">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-sm font-bold text-[#192820]">Admin Console</p>
              <p className="text-[11px] text-[#58665E]">Demo / Staging</p>
            </div>
          </div>
          <nav aria-label="Admin navigation" className="flex-1 p-3 space-y-1">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
                      isActive ? 'bg-[#E7F4ED] text-[#104B38]' : 'text-[#58665E] hover:bg-[#EEF3EF] hover:text-[#192820]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
          <div className="border-t border-[#E1E9E3] p-3">
            <button
              type="button"
              onClick={() => navigate('/app')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium text-[#58665E] hover:bg-[#EEF3EF] hover:text-[#192820] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>{t('nav.exitAdmin')}</span>
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0 flex flex-col">
          <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-[#E1E9E3] bg-white px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              {headerSlot ?? (
                <h1 className="font-display text-lg font-bold text-[#192820] truncate sm:text-xl">
                  {title}
                </h1>
              )}
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <Badge tone="demo">{badgeText}</Badge>
              <HomeButton />
              <ThemeToggleButton />
              <LanguageToggleButton compact />
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#192820] text-xs font-semibold text-white">
                AD
              </div>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile bottom nav for Admin */}
      <nav aria-label="Admin mobile navigation" className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-[#E1E9E3] bg-white lg:hidden">
        {[
          { to: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
          { to: '/admin/users', label: 'Users', icon: Users },
          { to: '/admin/catalog', label: 'Catalog', icon: Database },
          { to: '/admin/settings', label: 'Settings', icon: Sliders },
          { to: '/admin/recipes', label: 'Add Recipes', icon: BookOpen },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium ${
                  isActive ? 'text-[#176B4D]' : 'text-[#58665E]'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}

export function NutritionistShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col">
      <GlobalStatusBanners />
      <header className="sticky top-0 z-30 border-b border-[#E1E9E3] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="shrink-0"><BrandMark size={30} /></Link>
            <div className="min-w-0">
              <h1 className="font-display text-base font-bold text-[#192820] truncate sm:text-lg">{title}</h1>
              <p className="text-[11px] text-[#58665E]">Consented client records only</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge tone="primary">Verified RD</Badge>
            <HomeButton />
            <ThemeToggleButton />
            <LanguageToggleButton compact />
            <Link to="/app">
              <Button variant="outline" size="sm">{t('nav.exitWorkspace')}</Button>
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
