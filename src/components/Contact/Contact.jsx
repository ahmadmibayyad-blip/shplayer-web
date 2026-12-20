import React, { useState } from 'react';
import { useLang } from '../../hooks/useLang';
import { WHATSAPP_NUMBER } from '../LayOut/LayOut';

const waLink = (text) => `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export default function Contact() {
  const { t } = useLang();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  // There is no contact endpoint on the backend, so the message is handed to WhatsApp support.
  const handleSubmit = (e) => {
    e.preventDefault();
    const text = [form.subject && `*${form.subject}*`, form.message, '', `${form.name}${form.email ? ` · ${form.email}` : ''}`]
      .filter((l) => l !== false).join('\n');
    window.open(waLink(text), '_blank', 'noopener');
  };

  return (
    <section id="contact" className="relative scroll-mt-20 overflow-hidden py-20 md:py-28">
      <div className="absolute start-0 top-1/3 -z-10 h-80 w-80 rounded-full bg-sky-500/10 blur-[120px]" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div>
          <p className="eyebrow">{t('contactEyebrow')}</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">{t('ContactUs')}</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-400">{t('contactSubtitle')}</p>
          <a href={waLink()} target="_blank" rel="noopener noreferrer"
            className="btn mt-8 h-12 bg-emerald-500 px-6 text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-400">
            <span className="icon-[mdi--whatsapp] text-xl" /> {t('chatOnWhatsApp')}
          </a>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4 p-6 md:p-8">
          <h3 className="text-lg font-semibold text-white">{t('SendMessage')}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="label">{t('FullName')}</label>
              <input id="c-name" name="name" value={form.name} onChange={update} className="input" required autoComplete="name" />
            </div>
            <div>
              <label htmlFor="c-email" className="label">{t('Email')}</label>
              <input id="c-email" name="email" type="email" value={form.email} onChange={update} className="input" autoComplete="email" dir="ltr" />
            </div>
          </div>
          <div>
            <label htmlFor="c-subject" className="label">{t('Subject')}</label>
            <input id="c-subject" name="subject" value={form.subject} onChange={update} className="input" />
          </div>
          <div>
            <label htmlFor="c-message" className="label">{t('YourMessage')}</label>
            <textarea id="c-message" name="message" rows={5} value={form.message} onChange={update} className="input resize-none" required />
          </div>
          <button type="submit" className="btn-primary h-12 w-full">
            <span className="icon-[mdi--send] text-lg rtl:rotate-180" /> {t('SendMessageButton')}
          </button>
          <p className="text-center text-xs text-slate-500">{t('contactSendVia')}</p>
        </form>
      </div>
    </section>
  );
}
