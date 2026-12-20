import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

/** Renders a CMS-managed page (Terms, Privacy) fetched from the backend. */
export default function ContentPage({ page, title, icon }) {
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch(`https://shplayer.onrender.com/footerContent/get?page=${page}`, { headers: { 'Content-Type': 'application/json' } });
        const data = await response.json();
        if (response.ok) setHtml(data.footerContent?.content || '');
        else if (response.status === 500) toast.error(data.message, { theme: 'dark' });
        else toast('An error occurred. Please try again.', { theme: 'dark' });
      } catch (err) {
        console.error('Error loading content:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [page]);

  return (
    <main className="relative pt-28 pb-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-sky-500/10 to-transparent" aria-hidden="true" />
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="mb-10 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/10 ring-1 ring-inset ring-sky-400/20">
            <span className={`${icon} text-2xl text-sky-300`} />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl">{title}</h1>
        </div>
        <article className="card p-6 md:p-10">
          {loading ? (
            <div className="space-y-3">
              {[90, 75, 85, 60, 80].map((w, i) => <div key={i} className="h-3 animate-pulse rounded bg-white/[0.06]" style={{ width: `${w}%` }} />)}
            </div>
          ) : (
            <div className="prose-dark" dangerouslySetInnerHTML={{ __html: html }} />
          )}
        </article>
      </div>
    </main>
  );
}
