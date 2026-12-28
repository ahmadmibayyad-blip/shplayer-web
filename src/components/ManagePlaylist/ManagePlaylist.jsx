import React, { useEffect, useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useLang } from '../../hooks/useLang';
import { Modal, PageHeader, Spinner, ErrorAlert, isPlaylistProtected } from '../ui/ui.jsx';

const API = 'https://shplayer.onrender.com';
const authHeaders = () => ({ 'Content-Type': 'application/json', authorization: `shM0${localStorage.getItem('authToken')}` });
const nameOf = (p) => p.playlist_name || p.name || '';

export default function ManagePlaylist() {
  const { t } = useLang();
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [unlockTarget, setUnlockTarget] = useState(null);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [checking, setChecking] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch(`${API}/playList/get`, { headers: authHeaders() });
        if (response.ok) {
          const data = await response.json();
          setPlaylists(data.allPlaylists || []);
        } else setError('Failed to load playlists');
      } catch (err) {
        console.error('Error fetching playlists:', err);
        setError('Failed to load playlists');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return playlists;
    return playlists.filter((p) => nameOf(p).toLowerCase().includes(q) || (!isPlaylistProtected(p) && p.url?.toLowerCase().includes(q)));
  }, [playlists, searchQuery]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const response = await fetch(`${API}/playList/delete/${deleteTarget._id}`, { method: 'DELETE', headers: authHeaders() });
      if (!response.ok) throw new Error('Failed to delete playlist');
      setPlaylists((ps) => ps.filter((p) => p._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch {
      toast.error(t('deleteFailed'), { theme: 'dark' });
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (playlist) => {
    if (isPlaylistProtected(playlist)) {
      setPassword(''); setPasswordError(''); setUnlockTarget(playlist);
    } else {
      navigate(`editplaylist/${playlist._id}`, { state: { playlist } });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setChecking(true);
    try {
      const response = await fetch(`${API}/playList/checkPassword/${unlockTarget._id}`, {
        method: 'POST', headers: authHeaders(), body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (response.ok) {
        toast.success(data.message, { theme: 'dark' });
        // If the API returns the unlocked playlist (e.g. with its URL), use those details too.
        const unlocked = data.playlist || data.playList;
        const playlist = unlocked && typeof unlocked === 'object' ? { ...unlockTarget, ...unlocked } : unlockTarget;
        setUnlockTarget(null);
        navigate(`editplaylist/${playlist._id}`, { state: { playlist, password } });
      } else {
        const messages = { 404: 'Playlist not found', 400: data.message || 'Invalid request', 500: 'Server error occurred' };
        setPasswordError(messages[response.status] || 'An error occurred. Please try again.');
      }
    } catch (err) {
      console.error('Error checking password:', err);
      setPasswordError('An error occurred. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={t('ManagePlaylist')}
        subtitle={t('playlistsSubtitle')}
        actions={
          <NavLink to="addplaylist" className="btn-primary">
            <span className="icon-[mdi--plus] text-lg" />{t('AddPlaylist')}
          </NavLink>
        }
      />

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-white/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <span className="icon-[mdi--magnify] pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-lg text-slate-500" />
            <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="input h-10 ps-10" placeholder={t('searchPlaylists')} aria-label={t('searchPlaylists')} />
          </div>
          {!loading && !error && (
            <span className="text-sm text-slate-500">{filtered.length} / {playlists.length}</span>
          )}
        </div>

        {loading ? (
          <div className="divide-y divide-white/[0.05]">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-4 p-5">
                <div className="h-10 w-10 animate-pulse rounded-xl bg-white/[0.05]" />
                <div className="flex-1 space-y-2"><div className="h-3 w-40 animate-pulse rounded bg-white/[0.06]" /><div className="h-3 w-72 max-w-full animate-pulse rounded bg-white/[0.04]" /></div>
              </div>
            ))}
            <p className="sr-only">{t('LoadingPlaylists')}</p>
          </div>
        ) : error ? (
          <div className="p-5"><ErrorAlert>{error}</ErrorAlert></div>
        ) : playlists.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-500/10 ring-1 ring-inset ring-sky-400/20">
              <span className="icon-[mdi--playlist-music-outline] text-3xl text-sky-300" />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-white">{t('noPlaylists')}</h2>
            <p className="mt-2 max-w-sm text-sm text-slate-400">{t('noPlaylistsDesc')}</p>
            <NavLink to="addplaylist" className="btn-primary mt-6"><span className="icon-[mdi--plus] text-lg" />{t('AddPlaylist')}</NavLink>
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-6 py-12 text-center text-slate-400">{t('noResults')}</p>
        ) : (
          <ul className="divide-y divide-white/[0.05]">
            {filtered.map((playlist) => (
              <li key={playlist._id} className="group flex items-center gap-4 px-4 py-4 transition hover:bg-white/[0.02] sm:px-5">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${isPlaylistProtected(playlist) ? 'bg-amber-500/10 ring-amber-400/20' : 'bg-sky-500/10 ring-sky-400/20'}`}>
                  <span className={`${isPlaylistProtected(playlist) ? 'icon-[mdi--lock-outline] text-amber-300' : 'icon-[mdi--playlist-play] text-sky-300'} text-xl`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium text-white">{nameOf(playlist)}</p>
                    {isPlaylistProtected(playlist) && <span className="chip bg-amber-500/10 text-amber-300 ring-amber-400/20 py-0.5">{t('protectedLabel')}</span>}
                  </div>
                  <p className="mt-0.5 truncate font-mono text-xs text-slate-500" dir="ltr">
                    {isPlaylistProtected(playlist) ? '••••••••••••••••' : playlist.url}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button type="button" className="btn-icon" onClick={() => handleEdit(playlist)} title={t('edit')} aria-label={`${t('edit')} ${nameOf(playlist)}`}>
                    <span className="icon-[mdi--pencil-outline] text-lg" />
                  </button>
                  <button type="button" className="btn-icon hover:!bg-red-500/10 hover:!text-red-300" onClick={() => setDeleteTarget(playlist)} title={t('delete')} aria-label={`${t('delete')} ${nameOf(playlist)}`}>
                    <span className="icon-[mdi--trash-can-outline] text-lg" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={Boolean(unlockTarget)} onClose={() => setUnlockTarget(null)} title={t('unlockTitle')} description={t('unlockDesc')}>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" placeholder={t('Enterpassword')} autoFocus aria-label={t('Password')} />
          <ErrorAlert>{passwordError}</ErrorAlert>
          <div className="flex justify-end gap-3 pt-1">
            <button type="button" onClick={() => setUnlockTarget(null)} className="btn-secondary">{t('Cancel')}</button>
            <button type="submit" disabled={checking || !password} className="btn-primary min-w-[110px]">
              {checking ? <Spinner /> : <><span className="icon-[mdi--lock-open-variant-outline] text-lg" />{t('unlock')}</>}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)} title={t('deleteTitle')}>
        <p className="text-sm text-slate-400">
          <strong className="text-white">“{deleteTarget && nameOf(deleteTarget)}”</strong> · {t('deleteDesc')}
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => setDeleteTarget(null)} className="btn-secondary" disabled={deleting}>{t('Cancel')}</button>
          <button type="button" onClick={confirmDelete} className="btn-danger min-w-[100px]" disabled={deleting}>
            {deleting ? <Spinner /> : t('delete')}
          </button>
        </div>
      </Modal>
    </div>
  );
}
