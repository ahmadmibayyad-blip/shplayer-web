import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import flagEn from '../../assets/Image/FlagKingdom.svg';
import flagAr from '../../assets/Image/egypt.png';
import logo from '../../assets/Image/wishlogo.png';
import { useLang } from '../../hooks/useLang';

const languages = [
  { name: 'English', code: 'en', flag: flagEn },
  { name: 'العربية', code: 'ar', flag: flagAr },
];

/** Scrolls to a section on the home page, navigating there first if needed. */
export function useSectionNav() {
  const location = useLocation();
  const navigate = useNavigate();
  return (id) => {
    const go = () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (location.pathname === '/') go();
    else { navigate('/'); setTimeout(go, 120); }
  };
}

export default function Navbar() {
  const { t, code } = useLang();
  const location = useLocation();
  const navigate = useNavigate();
  const goTo = useSectionNav();
  const [isLoggedIn] = useState(() => Boolean(localStorage.getItem('authToken')));
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Logged-in users landing on the home page go straight to their dashboard.
  useEffect(() => {
    if (isLoggedIn && location.pathname === '/') navigate('/manageplaylist');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const changeLanguage = (lang) => {
    localStorage.setItem('lang', lang);
    window.location.reload();
  };

  const current = languages.find((l) => l.code === code);
  const links = [
    { id: 'home', label: t('home') },
    { id: 'features', label: t('featuresEyebrow') },
    { id: 'faqs', label: t('faqs') },
    { id: 'contact', label: t('contact') },
  ];
  const solid = scrolled || menuOpen || location.pathname !== '/';

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${solid ? 'bg-ink-950/80 backdrop-blur-xl border-b border-white/[0.06]' : 'bg-transparent border-b border-transparent'}`}>
      <nav className="mx-auto flex h-16 md:h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <NavLink to="/" className="flex items-center gap-2.5 shrink-0" aria-label="SH Player home">
          <img src={logo} className="w-9 h-9 object-contain" alt="" />
          <span className="text-[17px] font-bold tracking-tight text-white">SH <span className="text-gradient">Player</span></span>
        </NavLink>

        <ul className="hidden md:flex items-center gap-1 rounded-full bg-white/[0.03] p-1 ring-1 ring-inset ring-white/[0.06]">
          {links.map((l) => (
            <li key={l.id}>
              <button type="button" onClick={() => goTo(l.id)}
                className="rounded-full px-4 py-1.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white">
                {l.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Menu as="div" className="relative">
            <MenuButton className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-slate-300 ring-1 ring-inset ring-white/10 hover:bg-white/5 hover:text-white transition" aria-label={t('language')}>
              <img src={current.flag} alt="" className="w-5 h-5 rounded-full object-cover" />
              <span className="uppercase font-medium">{current.code}</span>
              <span className="icon-[mdi--chevron-down] text-base opacity-70" />
            </MenuButton>
            <MenuItems anchor="bottom end" transition
              className="z-[60] mt-2 w-44 origin-top-right rounded-xl bg-ink-850 p-1.5 shadow-2xl ring-1 ring-white/10 focus:outline-none transition duration-150 data-[closed]:scale-95 data-[closed]:opacity-0">
              {languages.map((l) => (
                <MenuItem key={l.code}>
                  <button type="button" onClick={() => changeLanguage(l.code)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-200 data-[focus]:bg-white/[0.06]">
                    <img src={l.flag} alt="" className="w-5 h-5 rounded-full object-cover" />
                    <span className="flex-1 text-start">{l.name}</span>
                    {l.code === code && <span className="icon-[mdi--check] text-sky-400" />}
                  </button>
                </MenuItem>
              ))}
            </MenuItems>
          </Menu>

          {isLoggedIn ? (
            <NavLink to="/manageplaylist" className="btn-primary hidden sm:inline-flex h-10">
              <span className="icon-[mdi--view-dashboard-outline] text-lg" />
              {t('dashboard')}
            </NavLink>
          ) : (
            <button type="button" onClick={() => goTo('home')} className="btn-primary hidden sm:inline-flex h-10">
              {t('Login')}
            </button>
          )}

          <button type="button" className="btn-icon md:hidden" onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={menuOpen ? t('closeMenu') : t('openMenu')}>
            <span className={`${menuOpen ? 'icon-[mdi--close]' : 'icon-[mdi--menu]'} text-2xl`} />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-white/[0.06] px-4 pb-5 pt-3 animate-fade-up">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.id}>
                <button type="button" onClick={() => { setMenuOpen(false); goTo(l.id); }}
                  className="w-full rounded-lg px-3 py-2.5 text-start text-[15px] font-medium text-slate-200 hover:bg-white/5">
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3">
            {isLoggedIn ? (
              <NavLink to="/manageplaylist" className="btn-primary w-full">{t('dashboard')}</NavLink>
            ) : (
              <button type="button" onClick={() => { setMenuOpen(false); goTo('home'); }} className="btn-primary w-full">{t('Login')}</button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
