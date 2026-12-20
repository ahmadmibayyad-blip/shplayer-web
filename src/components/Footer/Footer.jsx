import React from 'react';
import { NavLink } from 'react-router-dom';
import logo from '../../assets/Image/wishlogo.png';
import { useLang } from '../../hooks/useLang';
import { useSectionNav } from '../Navbar/Navbar';

export default function Footer() {
  const { t } = useLang();
  const goTo = useSectionNav();
  return (
    <footer className="relative border-t border-white/[0.06] bg-ink-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:px-8 md:grid-cols-12">
        <div className="md:col-span-6">
          <div className="flex items-center gap-2.5">
            <img src={logo} alt="" className="w-9 h-9 object-contain" />
            <span className="text-lg font-bold text-white">SH <span className="text-gradient">Player</span></span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">{t('aboutDesc')}</p>
        </div>
        <div className="md:col-span-3">
          <h2 className="text-sm font-semibold text-white">{t('quickLinks')}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[['home', t('home')], ['faqs', t('faqs')], ['contact', t('contact')]].map(([id, label]) => (
              <li key={id}><button type="button" onClick={() => goTo(id)} className="text-slate-400 hover:text-white transition">{label}</button></li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <h2 className="text-sm font-semibold text-white">{t('PoliciesConditions')}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><NavLink to="/termsCondition" className="text-slate-400 hover:text-white transition">{t('TermsConditions')}</NavLink></li>
            <li><NavLink to="/privacyPolicy" className="text-slate-400 hover:text-white transition">{t('PrivacyPolicy')}</NavLink></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/[0.06]">
        <p className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-slate-500 sm:px-6 lg:px-8">{t('footer')}</p>
      </div>
    </footer>
  );
}
