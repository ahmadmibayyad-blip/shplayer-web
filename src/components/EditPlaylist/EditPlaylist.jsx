import React, { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useLang } from '../../hooks/useLang';
import PlaylistForm from '../ui/PlaylistForm.jsx';
import { isPlaylistProtected } from '../ui/ui.jsx';

export default function EditPlaylist() {
  const { t } = useLang();
  const location = useLocation();
  const navigate = useNavigate();
  const { playlist, password: verifiedPassword } = location.state || {};
  const [values, setValues] = useState({
    name: playlist?.playlist_name || playlist?.name || '',
    url: playlist?.url || '',
    isProtected: isPlaylistProtected(playlist),
    // The password the user just verified in the unlock dialog is kept, so saving
    // a protected playlist doesn't fail with "password required".
    password: verifiedPassword || '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Opened directly (e.g. page refresh) without the playlist in router state.
  if (!playlist) return <Navigate to="/manageplaylist" replace />;

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    if (values.isProtected && !values.password) {
      setError(t('errorMessageThree'));
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`https://shplayer.onrender.com/playList/update/${playlist._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', authorization: `shM0${localStorage.getItem('authToken')}` },
        body: JSON.stringify({
          name: values.name,
          url: values.url,
          isProtected: values.isProtected,
          ...(values.isProtected && { password: values.password }),
        }),
      });
      if (response.ok) navigate('/manageplaylist');
      else {
        const result = await response.json();
        setError(result.message || t('EditErrorMessageOne'));
      }
    } catch (err) {
      console.error(t('EditErrorMessageTwo'), err);
      setError(t('EditErrorMessageThree'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PlaylistForm title={t('EditPlaylist')} subtitle={t('editPlaylistSubtitle')} icon="icon-[mdi--playlist-edit]"
      values={values} onChange={onChange} onSubmit={handleUpdate} error={error} loading={loading} submitLabel={t('SaveChanges')}
      passwordHint={verifiedPassword ? t('keepPasswordHint') : undefined} />
  );
}
