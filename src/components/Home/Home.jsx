import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import heroBg from '../../assets/Image/manage_playlist_bg.png';
import showcase from '../../assets/Image/wishtv.jpg';
import samsung from '../../assets/Image/samsung.png';
import android from '../../assets/Image/android.png';
import lg from '../../assets/Image/lg.png';
import sony from '../../assets/Image/sony.png';
import windows from '../../assets/Image/windows.png';
import apple from '../../assets/Image/apple.png';
import About from '../About/About';
import Faqs from '../Faqs/Faqs';
import Contact from '../Contact/Contact';
import Loader from '../Loader/Loader.jsx';
import Captcha from '../Captcha/Captcha.jsx';
import { Spinner, formatMac, Notice } from '../ui/ui.jsx';
import { useLang } from '../../hooks/useLang';
import { useSectionNav } from '../Navbar/Navbar';

const DEVICES = [
  // Source images have very different padding, so each logo gets its own width.
  { src: samsung, alt: 'Samsung', w: 'w-40', sm: 'w-24' },
  { src: android, alt: 'Android', w: 'w-32', sm: 'w-20' },
  { src: lg, alt: 'LG', w: 'w-24', sm: 'w-16' },
  { src: sony, alt: 'Sony', w: 'w-32', sm: 'w-20' },
  { src: windows, alt: 'Windows', w: 'w-36', sm: 'w-24' },
  { src: apple, alt: 'Apple TV', w: 'w-28', sm: 'w-16' },
];

export default function Home() {
  const { t } = useLang();
  const goTo = useSectionNav();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const queryMac = query.get('macAddress');
  const queryKey = query.get('deviceKey');

  const [macAddress, setMacAddress] = useState(queryMac ? queryMac.toLowerCase() : '');
  const [deviceKey, setDeviceKey] = useState(queryKey || '');
  const [isLoader, setIsLoader] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [captchaError, setCaptchaError] = useState('');
  const captchaRef = useRef(null);
  const prefilled = Boolean(queryMac && queryKey);

  useEffect(() => {
    const id = setTimeout(() => setIsLoader(false), 600);
    return () => clearTimeout(id);
  }, []);

  // Device details arriving from the TV (QR code / link) are pre-filled; the user
  // still has to pass the CAPTCHA before logging in.
  useEffect(() => {
    if (!isLoader && prefilled) captchaRef.current?.focus();
  }, [isLoader, prefilled]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setCaptchaError('');
    const captcha = captchaRef.current;
    if (!captcha || captcha.isEmpty()) { setCaptchaError(t('captchaRequired')); captcha?.focus(); return; }
    if (!captcha.validate()) { setCaptchaError(t('captchaWrong')); return; }

    setIsLoading(true);
    try {
      const captchaToken = captcha.getToken();
      const response = await fetch('https://shplayer.onrender.com/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ macAddress: macAddress.toLowerCase(), deviceKey, ...(captchaToken && { captchaToken }) }),
      });
      const data = await response.json();
      if (response.status === 200) {
        localStorage.setItem('authToken', data.token);
        localStorage.setItem('macAddress', macAddress.toLowerCase());
        toast.success(data.message, { theme: 'dark' });
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(data.message, { theme: 'dark' });
        captcha.reset();
      }
    } catch (error) {
      console.error('Error during login:', error);
      toast.error(t('loginFailed'), { theme: 'dark' });
      captcha.reset();
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoader) return <Loader />;

  const features = [
    { icon: 'icon-[mdi--playlist-plus]', title: t('feature1Title'), desc: t('feature1Desc') },
    { icon: 'icon-[mdi--television-play]', title: t('feature2Title'), desc: t('feature2Desc') },
    { icon: 'icon-[mdi--shield-lock-outline]', title: t('feature3Title'), desc: t('feature3Desc') },
    { icon: 'icon-[mdi--swap-horizontal-circle-outline]', title: t('feature4Title'), desc: t('feature4Desc') },
  ];

  return (
    <main>
      {/* ---------------- HERO + LOGIN ---------------- */}
      <section id="home" className="relative isolate overflow-hidden scroll-mt-0">
        <img src={heroBg} alt="" aria-hidden="true" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-30 scale-105" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink-950/70 via-ink-950/85 to-ink-950" aria-hidden="true" />
        <div className="absolute inset-0 -z-10 bg-grid opacity-60" aria-hidden="true" />
        <div className="absolute -top-40 start-1/2 -z-10 h-[500px] w-[900px] -translate-x-1/2 rtl:translate-x-1/2 rounded-full bg-sky-500/20 blur-[120px]" aria-hidden="true" />
        <div className="absolute bottom-0 end-0 -z-10 h-[300px] w-[500px] rounded-full bg-orange-500/10 blur-[120px]" aria-hidden="true" />

        <div className="mx-auto grid min-h-[100svh] max-w-7xl items-center gap-12 px-4 pb-16 pt-28 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pt-24">
          <div className="lg:col-span-7 animate-fade-up text-center lg:text-start">
            <span className="chip bg-white/[0.04] text-slate-300 ring-white/10">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400" />
              {t('heroEyebrow')}
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-7xl">
              {t('heroTitleA')}<br />
              <span className="text-gradient">{t('heroTitleB')}</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-300/90 lg:mx-0">{t('WishTvWebsite')}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <button type="button" onClick={() => goTo('features')} className="btn-secondary h-12 px-6">
                {t('learnMore')} <span className="icon-[mdi--arrow-down] text-lg" />
              </button>
            </div>
            <div className="mt-12 hidden lg:flex items-center gap-6 opacity-60">
              {DEVICES.slice(0, 5).map((d) => (
                <img key={d.alt} src={d.src} alt={d.alt} className={`${d.sm} h-auto object-contain grayscale brightness-200`} />
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 animate-fade-up [animation-delay:120ms]">
            <div className="relative">
              <div className="absolute -inset-px rounded-[22px] bg-gradient-to-br from-sky-400/40 via-white/5 to-orange-400/30" aria-hidden="true" />
              <form onSubmit={handleLogin} id="login-form" noValidate={false}
                className="relative rounded-[21px] bg-ink-900/95 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
                <div className="mb-6">
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 ring-1 ring-inset ring-sky-400/20">
                    <span className="icon-[mdi--television-guide] text-2xl text-sky-300" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">{t('LoginPlaylist')}</h2>
                  <p className="mt-1 text-sm text-slate-400">{t('loginSubtitle')}</p>
                </div>

                {prefilled && <div className="mb-5"><Notice tone="sky">{t('prefilledFromTv')}</Notice></div>}

                <div className="space-y-4">
                  <div>
                    <label htmlFor="macAddress" className="label">{t('macAddress')}</label>
                    <div className="relative">
                      <span className="icon-[mdi--lan] pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-lg text-slate-500" />
                      <input id="macAddress" type="text" inputMode="text" autoComplete="off" dir="ltr"
                        value={macAddress} onChange={(e) => setMacAddress(formatMac(e.target.value))}
                        placeholder="00:1A:2B:3C:4D:5E" className="input input-mono ps-11" required />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="deviceKey" className="label">{t('deviceKey')}</label>
                    <div className="relative">
                      <span className="icon-[mdi--key-outline] pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-lg text-slate-500" />
                      <input id="deviceKey" type="text" autoComplete="off" dir="ltr"
                        value={deviceKey} onChange={(e) => setDeviceKey(e.target.value)}
                        className="input font-mono ps-11" required />
                    </div>
                  </div>
                  <div className="pt-1">
                    <Captcha ref={captchaRef} error={captchaError} onInput={() => captchaError && setCaptchaError('')} />
                  </div>
                </div>

                <button type="submit" disabled={isLoading} className="btn-primary mt-6 h-12 w-full text-[15px]">
                  {isLoading ? <Spinner className="w-5 h-5" /> : <>{t('Login')} <span className="icon-[mdi--arrow-right] text-lg rtl:rotate-180" /></>}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- FEATURES ---------------- */}
      <section id="features" className="relative scroll-mt-20 py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">{t('featuresEyebrow')}</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">{t('featuresTitle')}</h2>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="card group p-6 transition duration-300 hover:-translate-y-1 hover:ring-sky-400/30">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-orange-500/10 ring-1 ring-inset ring-white/10 transition group-hover:scale-105">
                  <span className={`${f.icon} text-2xl text-sky-300`} />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- SHOWCASE ---------------- */}
      <section className="relative pb-20 md:pb-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="eyebrow text-center">{t('showcaseEyebrow')}</p>
          <div className="relative mt-8">
            <div className="absolute inset-x-10 -bottom-10 h-40 rounded-full bg-sky-500/25 blur-[100px]" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-3xl ring-1 ring-white/10 shadow-2xl">
              <img src={showcase} alt="SH Player running on a smart TV" className="w-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- DEVICES ---------------- */}
      <section className="border-y border-white/[0.06] bg-ink-900/50 py-14">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="eyebrow">{t('devicesEyebrow')}</p>
          <h2 className="mt-3 text-xl font-semibold text-white md:text-2xl">{t('WishTvDevice')}</h2>
        </div>
        <div className="relative mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]" dir="ltr">
          <div className="flex w-max animate-marquee items-center gap-12 hover:[animation-play-state:paused]">
            {[...DEVICES, ...DEVICES].map((d, i) => (
              <img key={i} src={d.src} alt={i < DEVICES.length ? d.alt : ''} aria-hidden={i >= DEVICES.length}
                className={`${d.w} h-auto object-contain opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0`} />
            ))}
          </div>
        </div>
      </section>

      <About />
      <Faqs />
      <Contact />
    </main>
  );
}
