import React from 'react';
import { Dialog, DialogPanel, DialogTitle, DialogBackdrop } from '@headlessui/react';

export function Spinner({ className = 'w-4 h-4' }) {
  return (
    <svg className={`${className} animate-spin`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function PageHeader({ title, subtitle, actions, icon }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
      <div className="flex items-start gap-4">
        {icon && (
          <div className="hidden sm:flex w-12 h-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/20 to-orange-500/10 ring-1 ring-inset ring-white/10">
            <span className={`${icon} text-2xl text-sky-300`} />
          </div>
        )}
        <div>
          <h1 className="text-2xl md:text-[28px] font-bold tracking-tight text-white">{title}</h1>
          {subtitle && <p className="mt-1 text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function Notice({ label, children, tone = 'amber' }) {
  const tones = {
    amber: 'bg-amber-400/[0.06] text-amber-100/80 ring-amber-400/20',
    sky: 'bg-sky-400/[0.07] text-sky-100/85 ring-sky-400/25',
  };
  return (
    <div className={`flex gap-3 rounded-xl p-4 text-[13px] leading-relaxed ring-1 ring-inset ${tones[tone]}`}>
      <span className={`icon-[mdi--information-outline] text-lg shrink-0 ${tone === 'sky' ? 'text-sky-300' : 'text-amber-300'}`} />
      <p>{label && <strong className="font-semibold text-white me-1">{label}:</strong>}{children}</p>
    </div>
  );
}

export function Modal({ open, onClose, title, description, children, size = 'max-w-md' }) {
  return (
    <Dialog open={open} onClose={onClose} className="relative z-[100]">
      <DialogBackdrop transition className="fixed inset-0 bg-black/70 backdrop-blur-sm transition duration-200 data-[closed]:opacity-0" />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel transition className={`card w-full ${size} p-6 md:p-7 bg-ink-900 transition duration-200 data-[closed]:opacity-0 data-[closed]:scale-95`}>
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <DialogTitle className="text-lg font-semibold text-white">{title}</DialogTitle>
                {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
              </div>
              <button type="button" onClick={onClose} className="btn-icon -mt-1 -me-2" aria-label="Close">
                <span className="icon-[mdi--close] text-xl" />
              </button>
            </div>
            {children}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}

export function Field({ label, htmlFor, hint, children }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="label flex items-center justify-between">
          <span>{label}</span>
          {hint && <span className="text-xs font-normal text-slate-500">{hint}</span>}
        </label>
      )}
      {children}
    </div>
  );
}

export function ErrorAlert({ children }) {
  if (!children) return null;
  return (
    <div role="alert" className="flex items-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-200 ring-1 ring-inset ring-red-500/25">
      <span className="icon-[mdi--alert-circle-outline] text-lg shrink-0 text-red-400" />
      {children}
    </div>
  );
}

/** Formats raw input as a MAC address (aa:bb:cc:...), same rule as before the redesign. */
export function formatMac(value) {
  const raw = value.replace(/[^a-zA-Z0-9]/g, '');
  return raw.match(/.{1,2}/g)?.join(':') || '';
}

/**
 * True when a playlist is password-protected.
 * The API's field naming is not consistent (it uses snake_case such as playlist_name),
 * so every common spelling of the flag is accepted, as well as a stored password.
 */
const PROTECTED_KEYS = ['isProtected', 'is_protected', 'protected', 'isProtect', 'is_protect', 'isLocked', 'is_locked', 'locked', 'hasPassword', 'has_password'];
const PASSWORD_KEYS = ['password', 'playlist_password', 'playlistPassword', 'pin'];
const truthy = (v) => v === true || v === 1 || (typeof v === 'string' && ['true', '1', 'yes'].includes(v.trim().toLowerCase()));

export function isPlaylistProtected(playlist) {
  if (!playlist) return false;
  if (PROTECTED_KEYS.some((k) => truthy(playlist[k]))) return true;
  return PASSWORD_KEYS.some((k) => typeof playlist[k] === 'string' && playlist[k].trim() !== '');
}
