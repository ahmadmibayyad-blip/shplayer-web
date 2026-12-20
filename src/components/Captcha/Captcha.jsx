import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useLang } from '../../hooks/useLang';

/**
 * Login CAPTCHA.
 *
 * - If VITE_TURNSTILE_SITE_KEY is set, renders a Cloudflare Turnstile widget. Its token
 *   is returned by getToken() and must be verified by the backend to be effective.
 * - Otherwise, renders a built-in image CAPTCHA (distorted characters on a canvas)
 *   that is checked in the browser. This stops naive automated form submissions but,
 *   like any client-only check, can be bypassed by calling the API directly.
 *
 * Imperative API (via ref): validate() -> boolean, reset(), getToken() -> string|null
 */
const TURNSTILE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I lookalikes
const CODE_LENGTH = 2; // number of characters the user has to type
const W = 120, H = 56;

function randomCode(len = CODE_LENGTH) {
  const buf = new Uint32Array(len);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => CHARS[n % CHARS.length]).join('');
}
const rand = (a, b) => a + Math.random() * (b - a);

function drawCode(canvas, code) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0f172a'); bg.addColorStop(1, '#1e293b');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 60; i++) { // speckle noise
    ctx.fillStyle = `hsla(${rand(180, 260)},70%,70%,${rand(0.08, 0.3)})`;
    ctx.fillRect(rand(0, W), rand(0, H), 2, 2);
  }
  for (let i = 0; i < 4; i++) { // interference curves
    ctx.strokeStyle = `hsla(${rand(180, 30 + 360)},80%,65%,${rand(0.25, 0.5)})`;
    ctx.lineWidth = rand(1, 2);
    ctx.beginPath();
    ctx.moveTo(rand(0, 20), rand(0, H));
    ctx.bezierCurveTo(rand(40, 80), rand(0, H), rand(100, 140), rand(0, H), rand(160, W), rand(0, H));
    ctx.stroke();
  }
  const step = (W - 32) / code.length;
  [...code].forEach((ch, i) => {
    ctx.save();
    ctx.translate(16 + i * step + step / 2, H / 2 + rand(-4, 4));
    ctx.rotate(rand(-0.45, 0.45));
    ctx.font = `${Math.round(rand(30, 36))}px ui-monospace, "SFMono-Regular", Menlo, monospace`;
    ctx.fillStyle = `hsl(${rand(185, 215)}, 90%, ${rand(70, 85)}%)`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
}

const Captcha = forwardRef(function Captcha({ error, onInput }, ref) {
  const { t, code: langCode } = useLang();
  const canvasRef = useRef(null);
  const codeRef = useRef('');
  const [answer, setAnswer] = useState('');
  const inputRef = useRef(null);

  // Turnstile state
  const tsBox = useRef(null);
  const tsWidget = useRef(null);
  const [tsToken, setTsToken] = useState(null);

  const regenerate = useCallback(() => {
    codeRef.current = randomCode();
    setAnswer('');
    if (canvasRef.current) drawCode(canvasRef.current, codeRef.current);
  }, []);

  useEffect(() => {
    if (TURNSTILE_KEY) {
      const render = () => {
        if (!tsBox.current || tsWidget.current != null) return;
        tsWidget.current = window.turnstile.render(tsBox.current, {
          sitekey: TURNSTILE_KEY,
          theme: 'dark',
          language: langCode,
          callback: (tok) => setTsToken(tok),
          'expired-callback': () => setTsToken(null),
          'error-callback': () => setTsToken(null),
        });
      };
      if (window.turnstile) render();
      else {
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true; s.onload = render;
        document.head.appendChild(s);
      }
      return () => {
        if (tsWidget.current != null && window.turnstile) window.turnstile.remove(tsWidget.current);
        tsWidget.current = null;
      };
    }
    regenerate();
  }, [regenerate, langCode]);

  useImperativeHandle(ref, () => ({
    validate() {
      if (TURNSTILE_KEY) return Boolean(tsToken);
      const ok = answer.trim().toUpperCase() === codeRef.current;
      if (!ok) { regenerate(); inputRef.current?.focus(); }
      return ok;
    },
    reset() {
      if (TURNSTILE_KEY) { setTsToken(null); if (window.turnstile && tsWidget.current != null) window.turnstile.reset(tsWidget.current); }
      else regenerate();
    },
    getToken: () => (TURNSTILE_KEY ? tsToken : null),
    isEmpty: () => (TURNSTILE_KEY ? !tsToken : answer.trim() === ''),
    focus: () => inputRef.current?.focus(),
  }), [answer, tsToken, regenerate]);

  if (TURNSTILE_KEY) {
    return (
      <div>
        <span className="label">{t('captchaLabel')}</span>
        <div ref={tsBox} className="min-h-[65px]" />
        {error && <p className="mt-1.5 text-xs text-red-300">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <label htmlFor="captcha" className="label flex items-center gap-1.5">
        <span className="icon-[mdi--shield-check-outline] text-sky-400" />
        {t('captchaLabel')}
      </label>
      <div className="flex items-stretch gap-2">
        <div className="relative shrink-0 overflow-hidden rounded-xl ring-1 ring-inset ring-white/10" dir="ltr">
          <canvas ref={canvasRef} style={{ width: W, height: H }} className="block max-w-[46vw] h-auto" role="img" aria-label={t('captchaImageAlt')} />
        </div>
        <button type="button" onClick={() => { regenerate(); inputRef.current?.focus(); }}
          className="btn-icon h-auto w-11 shrink-0 rounded-xl bg-white/[0.04] ring-1 ring-inset ring-white/10"
          title={t('captchaRefresh')} aria-label={t('captchaRefresh')}>
          <span className="icon-[mdi--refresh] text-xl" />
        </button>
      </div>
      <input
        ref={inputRef}
        id="captcha"
        name="captcha"
        value={answer}
        onChange={(e) => { setAnswer(e.target.value.replace(/\s/g, '').slice(0, CODE_LENGTH)); onInput?.(); }}
        maxLength={CODE_LENGTH}
        placeholder={t('captchaPrompt')}
        autoComplete="off" autoCorrect="off" autoCapitalize="characters" spellCheck="false"
        dir="ltr"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'captcha-error' : undefined}
        className={`input input-mono uppercase placeholder:normal-case placeholder:tracking-normal placeholder:font-sans mt-2 ${error ? 'ring-red-500/60' : ''}`}
      />
      {error && <p id="captcha-error" className="mt-1.5 text-xs text-red-300">{error}</p>}
    </div>
  );
});

export default Captcha;
