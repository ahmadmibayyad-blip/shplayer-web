import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useLang } from '../../hooks/useLang';
import { Notice, PageHeader, Spinner } from '../ui/ui.jsx';

export default function ParentPin() {
  const { t } = useLang();
  const [pin, setPin] = useState('');
  const [show, setShow] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch('https://shplayer.onrender.com/lock/addParentPin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', authorization: `shM0${localStorage.getItem('authToken')}` },
        body: JSON.stringify({ pin }),
      });
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      setPin('');
      toast.success(data.message || t('pinUpdated'), { theme: 'dark' });
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('requestFailed'), { theme: 'dark' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title={t('parentPinTitle')} subtitle={t('resetParentPIN')} icon="icon-[mdi--shield-lock-outline]" />
      <form className="card space-y-6 p-6 md:p-8" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="new-pin" className="label">{t('newParentPin')}</label>
          <div className="relative">
            <input id="new-pin" type={show ? 'text' : 'password'} inputMode="numeric" autoComplete="new-password" dir="ltr"
              value={pin} onChange={(e) => setPin(e.target.value)} className="input pe-12 font-mono tracking-[0.3em]" required maxLength={17} />
            <button type="button" onClick={() => setShow((s) => !s)} className="btn-icon absolute end-1 top-1/2 -translate-y-1/2"
              aria-label={show ? 'Hide PIN' : 'Show PIN'}>
              <span className={`${show ? 'icon-[mdi--eye-off-outline]' : 'icon-[mdi--eye-outline]'} text-lg`} />
            </button>
          </div>
        </div>
        <Notice label={t('noteThree')}>{t('noteDescThree')}</Notice>
        <div className="flex justify-end">
          <button type="submit" disabled={isLoading} className="btn-primary min-w-[160px]">
            {isLoading ? <><Spinner />{t('Saving...')}</> : t('Save')}
          </button>
        </div>
      </form>
    </div>
  );
}
