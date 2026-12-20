import React from 'react';
import { NavLink } from 'react-router-dom';
import { useLang } from '../../hooks/useLang';

export default function NotFound() {
  const { t } = useLang();
  return (
    <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-4 pt-24">
      <div className="absolute inset-0 bg-grid" aria-hidden="true" />
      <div className="relative text-center">
        <p className="text-[120px] md:text-[160px] font-extrabold leading-none text-gradient">404</p>
        <h1 className="mt-2 text-2xl md:text-3xl font-bold text-white">{t('notFoundTitle')}</h1>
        <p className="mt-3 text-slate-400">{t('notFoundDesc')}</p>
        <NavLink to="/" className="btn-primary mt-8">
          <span className="icon-[mdi--arrow-left] text-lg rtl:rotate-180" />{t('backHome')}
        </NavLink>
      </div>
    </section>
  );
}
