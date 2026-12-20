import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../../hooks/useLang';
import PlaylistForm from '../ui/PlaylistForm.jsx';

export default function AddPlayList() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', url: '', isProtected: false, password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
  };

  const validate = () => {
    if (!values.name.trim()) return t('errorMessageOne');
    if (!values.url.trim()) return t('errorMessageTwo');
    if (values.isProtected && !values.password) return t('errorMessageThree');
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;

    setLoading(true);
    try {
      const response = await fetch('https://shplayer.onrender.com/playList/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', authorization: `shM0${localStorage.getItem('authToken')}` },
        body: JSON.stringify({
          name: values.name,
          url: values.url,
          isProtected: values.isProtected,
          ...(values.isProtected && { password: values.password }),
        }),
      });
      const result = await response.json();
      if (response.ok) navigate('/manageplaylist');
      else setError(result.message || 'Failed to save playlist');
    } catch {
      setError('An error occurred while processing your request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PlaylistForm title={t('AddPlaylistOne')} subtitle={t('addPlaylistSubtitle')} icon="icon-[mdi--playlist-plus]"
      values={values} onChange={onChange} onSubmit={handleSubmit} error={error} loading={loading} submitLabel={t('AddPlaylistTwo')} />
  );
}
