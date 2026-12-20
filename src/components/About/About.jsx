import React from 'react';
import tv from '../../assets/Image/TV.png';
import mobile from '../../assets/Image/mobile movie screen.png';
import appStore from '../../assets/Image/appstore.png';
import { useLang } from '../../hooks/useLang';

export default function About() {
  const { t } = useLang();
  return (
    <section id="about" className="relative py-20 md:py-28 overflow-hidden">
      <div className="mx-auto max-w-7xl space-y-24 px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <div className="absolute -inset-6 rounded-[32px] bg-gradient-to-tr from-sky-500/20 to-transparent blur-2xl" aria-hidden="true" />
            <img src={tv} alt="TV remote and popcorn" loading="lazy" className="relative w-full rounded-3xl object-cover ring-1 ring-white/10 shadow-2xl" />
          </div>
          <div>
            <p className="eyebrow">SH Player</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl">{t('wishtvAboutone')}</h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-400">{t('wishtvAboutTwo')}</p>
          </div>
        </div>

        <div className="card relative overflow-hidden p-8 md:p-12">
          <div className="absolute -end-20 -top-20 h-72 w-72 rounded-full bg-orange-500/15 blur-[100px]" aria-hidden="true" />
          <div className="relative grid items-center gap-10 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <h2 className="text-3xl font-bold leading-tight tracking-tight text-white md:text-4xl">
                {t('MobileVersion')} <span className="text-gradient">SH Player</span> {t('available')}
              </h2>
              <p className="mt-4 text-lg text-slate-400">{t('wishtvAppAboutThree')}</p>
              <img src={appStore} alt={t('appStoresAlt')} loading="lazy" className="mt-8 w-72 md:w-80" />
            </div>
            <div className="lg:col-span-2 flex justify-center">
              <img src={mobile} alt="SH Player mobile app" loading="lazy" className="w-56 md:w-64 drop-shadow-[0_30px_60px_rgba(14,165,233,0.25)] animate-float" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
