import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useLang } from '../../hooks/useLang';
import { Notice, PageHeader, Spinner } from '../ui/ui.jsx';

export default function SwitchMac() {
  const { t } = useLang();
  const [mac_address, setMacAddress] = useState('');
  const [id] = useState('66fadc1e68f2aa11843053be'); // device ID (unchanged from the original implementation)
  const [loading, setLoading] = useState(false);
  const currentMac = localStorage.getItem('macAddress');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('http://62.182.85.163:5053/api/devices/updateMac', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, mac_address }),
      });
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      console.log('Success:', data);
      toast.success(t('macUpdated'), { theme: 'dark' });
      setMacAddress('');
    } catch (error) {
      console.error('Error:', error);
      toast.error(t('requestFailed'), { theme: 'dark' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title={t('SwitchDevice')} subtitle={t('transferMacAddress')} icon="icon-[mdi--swap-horizontal]" />
      <form className="card space-y-6 p-6 md:p-8" onSubmit={handleSubmit}>
        <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <div className="rounded-xl bg-white/[0.03] p-4 ring-1 ring-inset ring-white/[0.07]">
            <p className="text-xs text-slate-500">{t('myDevice')}</p>
            <p className="mt-1 truncate font-mono text-sm text-slate-300" dir="ltr">{currentMac || '—'}</p>
          </div>
          <span className="icon-[mdi--arrow-right] mx-auto rotate-90 text-2xl text-sky-400 sm:rotate-0 rtl:sm:rotate-180" />
          <div>
            <label htmlFor="new-mac" className="label flex justify-between">
              <span>{t('newMacAddress')}</span>
              <span className="text-xs font-normal text-slate-500">{t('MaxLength')}: 17</span>
            </label>
            <input id="new-mac" type="text" dir="ltr" value={mac_address} onChange={(e) => setMacAddress(e.target.value)}
              className="input input-mono" placeholder="00:1A:2B:3C:4D:5E" required maxLength={17} />
          </div>
        </div>
        <Notice label={t('noteTwo')}>{t('noteDescTwo')}</Notice>
        <div className="flex justify-end">
          <button type="submit" disabled={loading} className="btn-primary min-w-[160px]">
            {loading ? <Spinner /> : t('Save')}
          </button>
        </div>
      </form>
    </div>
  );
}
