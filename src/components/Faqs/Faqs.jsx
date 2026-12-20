import React, { useEffect, useState } from 'react';
import { useLang } from '../../hooks/useLang';

export default function Faqs() {
  const { t } = useLang();
  const [activeIndex, setActiveIndex] = useState(0);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch('https://shplayer.onrender.com/faq/get', { headers: { 'Content-Type': 'application/json' } });
        const data = await response.json();
        if (response.ok) setFaqs(data.allFaq || []);
        else console.log(data.message);
      } catch (err) {
        console.error('Error loading FAQs:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <section id="faqs" className="scroll-mt-20 border-t border-white/[0.06] bg-ink-900/40 py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <p className="eyebrow">{t('faqsEyebrow')}</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white md:text-4xl">{t('faqsTitle')}</h2>
          <p className="mt-3 text-slate-400">{t('faqsSubtitle')}</p>
        </div>

        <div className="mt-12 space-y-3">
          {loading && [0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-white/[0.04]" />)}
          {!loading && faqs.length === 0 && <p className="text-center text-slate-500">{t('faqsEmpty')}</p>}
          {faqs.map((faq, index) => {
            const open = activeIndex === index;
            return (
              <div key={faq?._id || index} className={`rounded-2xl ring-1 ring-inset transition-colors ${open ? 'bg-white/[0.05] ring-sky-400/30' : 'bg-white/[0.02] ring-white/[0.07] hover:bg-white/[0.04]'}`}>
                <button type="button" onClick={() => setActiveIndex(open ? null : index)} aria-expanded={open}
                  aria-controls={`faq-panel-${index}`} id={`faq-btn-${index}`}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start md:px-6 md:py-5">
                  <span className="font-medium text-white">{faq?.question}</span>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/5 transition-transform duration-300 ${open ? 'rotate-45 bg-sky-500/20 text-sky-300' : 'text-slate-400'}`}>
                    <span className="icon-[mdi--plus] text-lg" />
                  </span>
                </button>
                <div id={`faq-panel-${index}`} role="region" aria-labelledby={`faq-btn-${index}`}
                  className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 leading-relaxed text-slate-400 md:px-6">{faq?.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
