import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useLang } from '../../hooks/useLang';
import { PageHeader } from '../ui/ui.jsx';

const DAY = 86400000;
const fmtDate = (v, locale) => {
  const d = v ? new Date(v) : null;
  return d && !isNaN(d) ? d.toLocaleDateString(locale === 'ar' ? 'ar' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : v || '—';
};

export default function AccountDetails() {
  const { t, code } = useLang();
  const [info, setInfo] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch('https://shplayer.onrender.com/user/userInfo', {
          headers: { 'Content-Type': 'application/json', authorization: `shM0${localStorage.getItem('authToken')}` },
        });
        const data = await response.json();
        if (response.ok) setInfo(data);
        else if (response.status === 500) toast.error(data.message, { theme: 'dark' });
        else toast(t('requestFailed'), { theme: 'dark' });
      } catch (err) {
        console.error('Error loading account:', err);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subscribed = Boolean(info?.is_subscribed);
  const start = info?.start_date ? new Date(info.start_date) : null;
  const end = info?.expire_date ? new Date(info.expire_date) : null;
  const validDates = start && end && !isNaN(start) && !isNaN(end);
  const daysLeft = validDates ? Math.max(0, Math.ceil((end - Date.now()) / DAY)) : null;
  const progress = validDates ? Math.min(100, Math.max(0, ((Date.now() - start) / (end - start)) * 100)) : 0;

  const rows = [
    { icon: 'icon-[mdi--lan]', label: t('macAddress'), value: <span className="font-mono" dir="ltr">{info?.mac_address || '—'}</span> },
    { icon: 'icon-[mdi--calendar-start]', label: t('CreationDate'), value: fmtDate(info?.start_date, code) },
    { icon: 'icon-[mdi--calendar-end]', label: t('ExpirationDate'), value: fmtDate(info?.expire_date, code) },
  ];

  return (
    <div className="max-w-3xl">
      <PageHeader title={t('AccountDetailstTitle')} subtitle={t('accountSubtitle')} icon="icon-[mdi--account-circle-outline]" />

      {!info ? (
        <div className="space-y-4">
          <div className="h-40 animate-pulse rounded-2xl bg-white/[0.04]" />
          <div className="h-48 animate-pulse rounded-2xl bg-white/[0.03]" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="card relative overflow-hidden p-6 md:p-8">
            <div className={`absolute -end-16 -top-16 h-56 w-56 rounded-full blur-[90px] ${subscribed ? 'bg-emerald-500/15' : 'bg-red-500/10'}`} aria-hidden="true" />
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-slate-400">{t('subscriptionPlan')}</p>
                <p className="mt-1 text-2xl font-bold text-white">{subscribed ? t('annualOneYear') : t('noPlan')}</p>
              </div>
              <span className={`chip ${subscribed ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-400/30' : 'bg-red-500/10 text-red-300 ring-red-400/30'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${subscribed ? 'bg-emerald-400' : 'bg-red-400'}`} />
                {subscribed ? t('active') : t('inactive')}
              </span>
            </div>

            {subscribed && validDates && (
              <div className="relative mt-6">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>{fmtDate(info.start_date, code)}</span>
                  <span className="font-medium text-white">{t('daysRemaining').replace('{n}', daysLeft)}</span>
                  <span>{fmtDate(info.expire_date, code)}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-400 to-orange-400 rtl:bg-gradient-to-l" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            {(!subscribed || (daysLeft !== null && daysLeft <= 30)) && (
              <NavLink to="../activatedevices" className="btn-primary relative mt-6">
                <span className="icon-[mdi--lightning-bolt] text-lg" />
                {subscribed ? t('renewSubscription') : t('activateOneYear')}
              </NavLink>
            )}
          </div>

          <div className="card divide-y divide-white/[0.05]">
            {rows.map((r) => (
              <div key={r.label} className="flex items-center justify-between gap-4 px-6 py-4">
                <span className="flex items-center gap-3 text-sm text-slate-400">
                  <span className={`${r.icon} text-lg text-slate-500`} />{r.label}
                </span>
                <span className="text-end text-sm font-medium text-white">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
