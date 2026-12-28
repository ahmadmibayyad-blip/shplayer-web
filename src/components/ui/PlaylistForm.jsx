import React from 'react';
import { NavLink } from 'react-router-dom';
import { useLang } from '../../hooks/useLang';
import { ErrorAlert, PageHeader, Spinner } from './ui.jsx';

/** Shared, presentational form used by Add and Edit playlist pages. */
export default function PlaylistForm({ title, subtitle, icon, values, onChange, onSubmit, error, loading, submitLabel, passwordHint }) {
  const { t } = useLang();
  return (
    <div className="max-w-2xl">
      <NavLink to="/manageplaylist" className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <span className="icon-[mdi--arrow-left] text-base rtl:rotate-180" />{t('backToPlaylists')}
      </NavLink>
      <PageHeader title={title} subtitle={subtitle} icon={icon} />
      <form onSubmit={onSubmit} className="card space-y-6 p-6 md:p-8">
        <ErrorAlert>{error}</ErrorAlert>
        <div>
          <label htmlFor="playlistName" className="label">{t('PlaylistName')}</label>
          <input id="playlistName" name="name" value={values.name} onChange={onChange} className="input" placeholder={t('Enterplaylistname')} required />
        </div>
        <div>
          <label htmlFor="playlistUrl" className="label">{t('PlaylistURL')}</label>
          <div className="relative">
            <span className="icon-[mdi--link-variant] pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-lg text-slate-500" />
            <input id="playlistUrl" name="url" type="text" inputMode="url" dir="ltr" value={values.url} onChange={onChange}
              className="input ps-11 font-mono text-sm" placeholder="http://example.com/get.php?username=…&type=m3u_plus" required />
          </div>
        </div>

        <div className="rounded-xl bg-white/[0.02] p-4 ring-1 ring-inset ring-white/[0.07]">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <span>
              <span className="flex items-center gap-2 text-sm font-medium text-white">
                <span className="icon-[mdi--lock-outline] text-amber-300" />{t('ProtectedPlaylist')}
              </span>
              <span className="mt-1 block text-xs text-slate-500">{t('noteDescFour')}</span>
            </span>
            <span className="relative inline-flex shrink-0">
              <input type="checkbox" name="isProtected" checked={Boolean(values.isProtected)} onChange={onChange} className="peer sr-only" />
              <span className="h-6 w-11 rounded-full bg-white/10 transition peer-checked:bg-sky-500 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-400" />
              <span className="absolute start-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5" />
            </span>
          </label>
          {values.isProtected && (
            <div className="mt-4 animate-fade-up">
              <label htmlFor="password" className="label">{t('Password')}</label>
              <input id="password" name="password" type="password" value={values.password} onChange={onChange}
                className="input" placeholder={t('Enterpassword')} autoComplete="new-password" />
              {passwordHint && <p className="mt-1.5 text-xs text-slate-500">{passwordHint}</p>}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <NavLink to="/manageplaylist" className="btn-secondary">{t('Cancel')}</NavLink>
          <button type="submit" disabled={loading} className="btn-primary min-w-[180px]">
            {loading ? <><Spinner />{t('Saving')}</> : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
