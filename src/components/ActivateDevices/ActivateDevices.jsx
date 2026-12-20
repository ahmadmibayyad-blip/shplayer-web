import React, { useEffect, useState } from 'react';
import { CardElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { toast } from 'react-toastify';
import stripeLogo from '../../assets/Image/Stripe-Logo1.png';
import visa from '../../assets/Image/visa.webp';
import { useLang } from '../../hooks/useLang';
import { Modal, Notice, PageHeader, Spinner, formatMac } from '../ui/ui.jsx';

const API = 'https://shplayer.onrender.com';

export default function ActivateDevices() {
  const { t } = useLang();
  const stripe = useStripe();
  const elements = useElements();
  const [payPopUp, setPayPopUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isMacAddress, setIsMacAddress] = useState(localStorage.getItem('macAddress') || '');
  const [price, setPrice] = useState(0);
  const [priceLoading, setPriceLoading] = useState(true);

  const priceLabel = `$${price}`;

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch(`${API}/price/get`, { headers: { 'Content-Type': 'application/json' } });
        const data = await response.json();
        if (response.ok) setPrice(data.subscriptionPrice.price);
        else console.log(data.message);
      } catch (err) {
        console.error('Error loading price:', err);
      } finally {
        setPriceLoading(false);
      }
    })();
  }, []);

  function openPopup() {
    if (price != 0) setPayPopUp(true);
    else toast.error(t('priceUnavailable'), { theme: 'dark' });
  }

  const handlePayment = async (e) => {
    e.preventDefault();
    if (isMacAddress === '') {
      toast.error(t('macRequired'), { theme: 'dark' });
      return;
    }
    if (!stripe || !elements) return;
    setIsLoading(true);
    try {
      // Payment intent: a single, one-off charge for the annual subscription
      const response = await fetch(`${API}/subscription/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: `shM0${localStorage.getItem('authToken')}` },
        body: JSON.stringify({ amount: Math.round(price * 100), macAddress: isMacAddress }), // cents
      });
      const data = await response.json();
      const cardElement = elements.getElement(CardElement);
      const { error, paymentIntent } = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: { card: cardElement, billing_details: { name: isMacAddress } },
      });
      if (error) {
        toast.error(error.message, { theme: 'dark' });
        setIsLoading(false);
      } else if (paymentIntent.status === 'succeeded') {
        await subscription();
      } else {
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Payment error:', err);
      toast.error(t('requestFailed'), { theme: 'dark' });
      setIsLoading(false);
    }
  };

  const subscription = async () => {
    try {
      const response = await fetch(`${API}/subscription/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: `shM0${localStorage.getItem('authToken')}` },
        body: JSON.stringify({ subscriptionType: 'yearly', cost: 10 }),
      });
      const data = await response.json();
      if (response.ok) {
        toast.success(data.message, { theme: 'dark' });
        setPayPopUp(false);
      } else if ([400, 404, 500].includes(response.status)) {
        toast.error(data.message, { theme: 'dark' });
      } else {
        toast(t('requestFailed'), { theme: 'dark' });
      }
    } catch (err) {
      console.error('Error starting subscription:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const features = [t('planFeature1'), t('planFeature2'), t('planFeature3'), t('planFeature4')];
  const summary = [
    [t('subscriptionPlan'), t('annualOneYear')],
    [t('validity'), t('twelveMonths')],
    [t('renewal'), t('manualRenewal')],
  ];

  return (
    <div>
      <PageHeader title={t('ActivateDevice')} subtitle={t('activateSubtitle')} icon="icon-[mdi--lightning-bolt-outline]" />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Pricing card */}
        <div className="relative lg:col-span-3">
          <div className="absolute -inset-px rounded-[17px] bg-gradient-to-br from-sky-400/50 via-white/5 to-orange-400/40" aria-hidden="true" />
          <div className="relative h-full rounded-2xl bg-ink-900 p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="icon-[mdi--calendar-check-outline] text-2xl text-sky-300" />
                <h2 className="text-lg font-semibold text-white">{t('annualPlan')}</h2>
              </div>
              <span className="chip bg-orange-500/10 text-orange-300 ring-orange-400/30">
                <span className="icon-[mdi--calendar-range] text-sm" />{t('annualBadge')}
              </span>
            </div>

            <div className="mt-6 flex items-end gap-2">
              {priceLoading ? (
                <div className="h-14 w-36 animate-pulse rounded-lg bg-white/[0.06]" />
              ) : (
                <>
                  <span className="text-5xl md:text-6xl font-extrabold tracking-tight text-white" dir="ltr">{price ? priceLabel : '—'}</span>
                  <span className="mb-2 text-lg font-medium text-slate-400">{t('perYear')}</span>
                </>
              )}
            </div>
            <p className="mt-2 text-sm font-medium text-sky-300">{t('oneYearSubscription')} · {t('billedOnce')}</p>

            <ul className="mt-6 space-y-3 border-t border-white/[0.06] pt-6">
              {features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-slate-300">
                  <span className="icon-[mdi--check-circle] mt-0.5 shrink-0 text-lg text-emerald-400" />{f}
                </li>
              ))}
            </ul>

            <button type="button" data-shot="checkout" onClick={openPopup} disabled={priceLoading} className="btn-primary mt-8 h-12 w-full text-[15px]">
              <span className="icon-[mdi--credit-card-outline] text-lg" />
              {t('activateOneYear')}{price ? ` · ${priceLabel}` : ''}
            </button>

            <div className="mt-5 flex items-center justify-center gap-4">
              <span className="text-xs text-slate-500">{t('PaymentMethod')}</span>
              <span className="rounded-md bg-white px-2 py-1"><img src={visa} alt="Visa / Mastercard" className="h-5 w-auto" /></span>
              <span className="rounded-md bg-white px-2 py-1"><img src={stripeLogo} alt="Stripe" className="h-5 w-auto" /></span>
            </div>
          </div>
        </div>

        {/* Explanation */}
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-semibold text-white">
              <span className="icon-[mdi--information-outline] text-lg text-sky-300" />{t('annualPlan')}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">{t('annualExplain')}</p>
            <dl className="mt-5 space-y-3 border-t border-white/[0.06] pt-5 text-sm">
              {summary.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-slate-500">{k}</dt><dd className="text-end font-medium text-white">{v}</dd></div>
              ))}
            </dl>
          </div>
          <Notice label={t('noteOne')}>{t('noteDesc')}</Notice>
        </div>
      </div>

      {/* Checkout */}
      <Modal open={payPopUp} onClose={() => !isLoading && setPayPopUp(false)} title={t('checkoutTitle')} description={t('oneYearSubscription')} size="max-w-lg">
        <form onSubmit={handlePayment} className="space-y-5">
          <div className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-inset ring-white/[0.07]">
            <dl className="space-y-2.5 text-sm">
              {summary.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-slate-400">{k}</dt><dd className="text-end font-medium text-white">{v}</dd></div>
              ))}
              <div className="flex items-end justify-between gap-4 border-t border-white/[0.07] pt-3">
                <dt className="font-medium text-white">{t('totalDueToday')}</dt>
                <dd className="text-end">
                  <span className="text-2xl font-bold text-white" dir="ltr">{priceLabel}</span>
                  <span className="ms-1 text-sm text-slate-400">{t('perYear')}</span>
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <label htmlFor="pay-mac" className="label">{t('macToActivate')}</label>
            <input id="pay-mac" name="macAddress" type="text" dir="ltr" value={isMacAddress}
              onChange={(e) => setIsMacAddress(formatMac(e.target.value))}
              className="input input-mono" placeholder="00:1A:2B:3C:4D:5E" required />
          </div>

          <div>
            <span className="label">{t('cardDetails')}</span>
            <div className="stripe-field">
              <CardElement options={{ hidePostalCode: true, style: { base: { fontSize: '16px', color: '#0f172a', '::placeholder': { color: '#94a3b8' } }, invalid: { color: '#dc2626' } } }} />
            </div>
          </div>

          <p className="flex gap-2 text-xs leading-relaxed text-slate-400">
            <span className="icon-[mdi--calendar-alert] shrink-0 text-base text-orange-300" />{t('annualExplain')}
          </p>

          <button type="submit" disabled={isLoading || !stripe} className="btn-primary h-12 w-full text-[15px]">
            {isLoading ? <Spinner className="w-5 h-5" /> : <><span className="icon-[mdi--lock-outline] text-lg" />{t('payForOneYear').replace('{price}', priceLabel)}</>}
          </button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <span className="icon-[mdi--shield-check-outline] text-sm" />{t('securedByStripe')}
          </p>
        </form>
      </Modal>
    </div>
  );
}
