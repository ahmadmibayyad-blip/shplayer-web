import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useLang } from '../../hooks/useLang';

export default function ManagePlaylistRouting() {
  const { t } = useLang();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const mac = localStorage.getItem('macAddress');

  useEffect(() => setMenuOpen(false), [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    window.location.reload();
  };

  const items = [
    { to: '', end: true, icon: 'icon-[mdi--playlist-play]', label: t('ManagePlaylist') },
    { to: 'activatedevices', icon: 'icon-[mdi--lightning-bolt-outline]', label: t('ActivateDeviceOne'), badge: t('annualPlan') },
    { to: 'switchmac', icon: 'icon-[mdi--swap-horizontal]', label: t('SwitchMac') },
    { to: 'parentpin', icon: 'icon-[mdi--shield-lock-outline]', label: t('ParentPin') },
    { to: 'accountdetails', icon: 'icon-[mdi--account-circle-outline]', label: t('AccountDetails') },
  ];
  const current = items.find((i) => (i.to === '' ? /\/manageplaylist\/?$/.test(pathname) : pathname.includes(i.to)));

  const nav = (
    <nav aria-label={t('dashboard')} className="flex h-full flex-col">
      <div className="mb-6 rounded-xl bg-gradient-to-br from-sky-500/10 to-orange-500/5 p-4 ring-1 ring-inset ring-white/[0.07]">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{t('myDevice')}</p>
        <div className="mt-1.5 flex items-center gap-2">
          <span className="icon-[mdi--television] text-lg text-sky-300" />
          <span className="truncate font-mono text-sm text-white" dir="ltr">{mac || '—'}</span>
        </div>
      </div>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} end={item.end}
              className={({ isActive }) => `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-white/[0.07] text-white ring-1 ring-inset ring-white/10' : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'}`}>
              {({ isActive }) => (<>
                <span className={`${item.icon} text-xl shrink-0 ${isActive ? 'text-sky-300' : ''}`} />
                <span className="flex-1">{item.label}</span>
                {item.badge && <span className="chip px-2 py-0.5 text-[10px] bg-orange-500/10 text-orange-300 ring-orange-400/25">{item.badge}</span>}
              </>)}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-6">
        <button type="button" onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-300/90 transition hover:bg-red-500/10 hover:text-red-200">
          <span className="icon-[mdi--logout] text-xl rtl:rotate-180" />{t('Logout')}
        </button>
      </div>
    </nav>
  );

  return (
    <div className="relative min-h-screen pt-16 md:pt-[72px]">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-gradient-to-b from-sky-500/[0.07] to-transparent" aria-hidden="true" />
      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6 sm:px-6 md:py-10 lg:px-8">
        {/* Desktop sidebar */}
        <aside className="hidden md:block w-72 shrink-0">
          <div className="card sticky top-[96px] h-[calc(100vh-128px)] max-h-[620px] p-4">{nav}</div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Mobile section switcher */}
          <button type="button" onClick={() => setMenuOpen(true)}
            className="card mb-6 flex w-full items-center justify-between px-4 py-3 md:hidden" aria-label={t('openMenu')}>
            <span className="flex items-center gap-3 text-sm font-medium text-white">
              <span className={`${current?.icon || 'icon-[mdi--view-dashboard-outline]'} text-xl text-sky-300`} />
              {current?.label || t('dashboard')}
            </span>
            <span className="icon-[mdi--menu] text-xl text-slate-400" />
          </button>

          <main className="animate-fade-up" key={pathname}>
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[70] md:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 start-0 flex w-[82%] max-w-xs flex-col bg-ink-900 p-4 shadow-2xl ring-1 ring-white/10 animate-fade-up">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-white">{t('dashboard')}</span>
              <button type="button" className="btn-icon" onClick={() => setMenuOpen(false)} aria-label={t('closeMenu')}>
                <span className="icon-[mdi--close] text-xl" />
              </button>
            </div>
            <div className="flex-1">{nav}</div>
          </div>
        </div>
      )}
    </div>
  );
}
