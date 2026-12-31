import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Users,
  Trophy,
  Image as ImageIcon,
  Settings,
  RotateCcw,
  Trash2,
  Plus,
  LogOut,
  ArrowLeft,
} from 'lucide-react';
import { api, ApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Achievement, Character, GameAsset, PlayerProgress, SiteSettings } from '../types';
import { CloudinaryUploadButton } from '../components/CloudinaryUploadButton';
import { ConfirmDialog } from '../components/ConfirmDialog';

type Tab = 'characters' | 'achievements' | 'assets' | 'progress' | 'settings';

export function AdminPage() {
  const { adminAuthenticated, adminEmail, setAdminAuthenticated, refreshSettings, refreshProgress } =
    useAuth();

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [tab, setTab] = useState<Tab>('characters');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [cloudinaryReady, setCloudinaryReady] = useState(false);

  const [characters, setCharacters] = useState<Character[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [assets, setAssets] = useState<GameAsset[]>([]);
  const [progress, setProgress] = useState<PlayerProgress | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  // Forms
  const [charForm, setCharForm] = useState({
    name: '',
    description: '',
    portraitUrl: '',
    portraitPublicId: '',
    spriteSheetUrl: '',
    spriteSheetPublicId: '',
    accentColor: '#f472b6',
    sortOrder: 10,
    frameWidth: 64,
    frameHeight: 64,
    rows: 1,
    columns: 1,
    fps: 8,
  });

  const [achForm, setAchForm] = useState({
    title: '',
    description: '',
    imageUrl: '',
    imagePublicId: '',
    coinCost: 10,
    sortOrder: 10,
  });

  const [assetForm, setAssetForm] = useState({
    name: '',
    assetKey: '',
    category: 'collectible' as GameAsset['category'],
    imageUrl: '',
    imagePublicId: '',
  });

  const [resetCoinValue, setResetCoinValue] = useState(0);
  const [confirmResetGame, setConfirmResetGame] = useState(false);
  const [newPin, setNewPin] = useState('');

  const loadAllAdminData = async () => {
    try {
      const [up, ch, ac, as, pr, st] = await Promise.all([
        api.adminGetUploadStatus(),
        api.adminListCharacters(),
        api.adminListAchievements(),
        api.adminListAssets(),
        api.adminGetProgress(),
        api.adminGetSettings(),
      ]);
      setCloudinaryReady(up.configured);
      setCharacters(ch.characters);
      setAchievements(ac.achievements);
      setAssets(as.assets);
      setProgress(pr.progress);
      setSiteSettings(st);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setAdminAuthenticated(false);
      }
    }
  };

  useEffect(() => {
    if (adminAuthenticated) {
      loadAllAdminData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await api.adminLogin(email, password);
      setAdminAuthenticated(true, res.email);
    } catch (err) {
      setLoginError(err instanceof ApiError ? err.message : 'Login failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await api.adminLogout().catch(() => {});
    setAdminAuthenticated(false);
  };

  if (!adminAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-12">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-[2rem] border border-amber-200/20 bg-[#331b10]/95 p-8 shadow-2xl"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/20 ring-1 ring-amber-400/40">
            <Shield className="h-7 w-7 text-amber-200" />
          </div>
          <h1 className="text-center font-display text-2xl font-extrabold text-amber-50">
            Admin Sanctuary
          </h1>
          <p className="mt-1 text-center text-xs text-amber-100/70">
            Sign in with administrator credentials to manage characters, memories, and gift settings.
          </p>

          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-amber-200/80 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3.5 py-2.5 text-sm text-amber-50 outline-none focus:border-pink-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-amber-200/80 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3.5 py-2.5 text-sm text-amber-50 outline-none focus:border-pink-400"
              />
            </div>
          </div>

          {loginError && (
            <p className="mt-4 rounded-xl bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-200 ring-1 ring-rose-400/40">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="mt-6 w-full rounded-full bg-gradient-to-r from-amber-500 to-pink-500 py-3 text-sm font-extrabold text-white shadow-lg cursor-pointer disabled:opacity-50"
          >
            {loggingIn ? 'Signing In...' : 'Sign In'}
          </button>

          <div className="mt-4 text-center">
            <Link to="/" className="text-xs font-semibold text-amber-200/70 hover:text-amber-100">
              ← Return to Gift Landing
            </Link>
          </div>
        </form>
      </div>
    );
  }

  const showOk = (text: string) => setStatusMsg({ type: 'ok', text });
  const showErr = (text: string) => setStatusMsg({ type: 'err', text });

  // --- Handlers ---
  const handleCreateCharacter = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminCreateCharacter({
        name: charForm.name,
        description: charForm.description,
        portraitUrl: charForm.portraitUrl,
        portraitPublicId: charForm.portraitPublicId || undefined,
        spriteSheetUrl: charForm.spriteSheetUrl || undefined,
        spriteSheetPublicId: charForm.spriteSheetPublicId || undefined,
        accentColor: charForm.accentColor,
        sortOrder: Number(charForm.sortOrder),
        isActive: true,
        animationConfig: {
          frameWidth: Number(charForm.frameWidth),
          frameHeight: Number(charForm.frameHeight),
          rows: Number(charForm.rows),
          columns: Number(charForm.columns),
          idleFrames: [0],
          runFrames: [0],
          jumpFrames: [0],
          fps: Number(charForm.fps),
        },
      });
      setCharForm({
        name: '',
        description: '',
        portraitUrl: '',
        portraitPublicId: '',
        spriteSheetUrl: '',
        spriteSheetPublicId: '',
        accentColor: '#f472b6',
        sortOrder: 10,
        frameWidth: 64,
        frameHeight: 64,
        rows: 1,
        columns: 1,
        fps: 8,
      });
      await loadAllAdminData();
      showOk('Character created.');
    } catch (err) {
      showErr(err instanceof ApiError ? err.message : 'Failed to create character.');
    }
  };

  const handleToggleCharacter = async (c: Character) => {
    try {
      await api.adminUpdateCharacter(c._id, { isActive: !c.isActive });
      await loadAllAdminData();
    } catch {
      showErr('Could not update character.');
    }
  };

  const handleDeleteCharacter = async (id: string) => {
    try {
      await api.adminDeleteCharacter(id);
      await loadAllAdminData();
      showOk('Character deleted.');
    } catch {
      showErr('Could not delete character.');
    }
  };

  const handleCreateAchievement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminCreateAchievement({
        title: achForm.title,
        description: achForm.description,
        imageUrl: achForm.imageUrl,
        imagePublicId: achForm.imagePublicId || undefined,
        coinCost: Number(achForm.coinCost),
        sortOrder: Number(achForm.sortOrder),
        isActive: true,
      });
      setAchForm({
        title: '',
        description: '',
        imageUrl: '',
        imagePublicId: '',
        coinCost: 10,
        sortOrder: 10,
      });
      await loadAllAdminData();
      showOk('Achievement added.');
    } catch (err) {
      showErr(err instanceof ApiError ? err.message : 'Failed to add achievement.');
    }
  };

  const handleToggleAchievement = async (a: Achievement) => {
    try {
      await api.adminUpdateAchievement(a._id, { isActive: !a.isActive });
      await loadAllAdminData();
    } catch {
      showErr('Could not update achievement.');
    }
  };

  const handleDeleteAchievement = async (id: string) => {
    try {
      await api.adminDeleteAchievement(id);
      await loadAllAdminData();
      showOk('Achievement deleted.');
    } catch {
      showErr('Could not delete achievement.');
    }
  };

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminCreateAsset({
        name: assetForm.name,
        assetKey: assetForm.assetKey,
        category: assetForm.category,
        imageUrl: assetForm.imageUrl,
        imagePublicId: assetForm.imagePublicId || undefined,
        isActive: true,
      });
      setAssetForm({
        name: '',
        assetKey: '',
        category: 'collectible',
        imageUrl: '',
        imagePublicId: '',
      });
      await loadAllAdminData();
      showOk('Game asset registered.');
    } catch (err) {
      showErr(err instanceof ApiError ? err.message : 'Failed to register asset.');
    }
  };

  const handleDeleteAsset = async (id: string) => {
    try {
      await api.adminDeleteAsset(id);
      await loadAllAdminData();
      showOk('Asset deleted.');
    } catch {
      showErr('Could not delete asset.');
    }
  };

  const handleResetCoins = async () => {
    try {
      const res = await api.adminResetCoins(Number(resetCoinValue));
      setProgress(res.progress);
      await refreshProgress();
      showOk(`Player cocoa pod balance set to ${resetCoinValue}.`);
    } catch (err) {
      showErr(err instanceof ApiError ? err.message : 'Failed to reset coins.');
    }
  };

  const handleResetGame = async () => {
    try {
      const res = await api.adminResetGame();
      setProgress(res.progress);
      setConfirmResetGame(false);
      await refreshProgress();
      showOk('Player progress, unlocked memories, and coins reset.');
    } catch {
      showErr('Failed to reset game.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteSettings) return;
    try {
      const updated = await api.adminUpdateSettings({
        recipientName: siteSettings.recipientName,
        heading: siteSettings.heading,
        introMessage: siteSettings.introMessage,
        themeSettings: siteSettings.themeSettings,
        newPin: newPin.trim() ? newPin.trim() : undefined,
      });
      setSiteSettings(updated);
      setNewPin('');
      await refreshSettings();
      showOk('Personalisation settings saved.');
    } catch (err) {
      showErr(err instanceof ApiError ? err.message : 'Failed to save settings.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200/15 pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-300/80">
            Admin Dashboard • {adminEmail}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-amber-50">
            Cocoa Kingdom Studio
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/characters"
            className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/20 px-4 py-2 text-xs font-bold text-amber-100 hover:bg-amber-100/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Player View
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/30 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {!cloudinaryReady && (
        <div className="mt-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          Cloudinary credentials are not configured in <code>.env</code> yet. You can still paste
          image URLs directly, or add Cloudinary keys for signed file uploads.
        </div>
      )}

      {statusMsg && (
        <div
          className={`mt-4 rounded-2xl px-4 py-3 text-sm font-semibold ring-1 ${
            statusMsg.type === 'ok'
              ? 'bg-emerald-500/20 text-emerald-200 ring-emerald-400/40'
              : 'bg-rose-500/20 text-rose-200 ring-rose-400/40'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            { id: 'characters', label: 'Characters', icon: Users },
            { id: 'achievements', label: 'Achievements', icon: Trophy },
            { id: 'assets', label: 'Game Assets', icon: ImageIcon },
            { id: 'progress', label: 'Player Progress', icon: RotateCcw },
            { id: 'settings', label: 'Personalisation', icon: Settings },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setStatusMsg(null);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-pink-500 to-amber-500 text-white shadow'
                  : 'border border-amber-200/15 bg-[#331b10] text-amber-100/80 hover:bg-[#422315]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB A: Characters */}
      {tab === 'characters' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleCreateCharacter}
            className="rounded-3xl border border-amber-200/15 bg-[#331b10]/90 p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-amber-50 flex items-center gap-2">
              <Plus className="h-4 w-4 text-pink-400" /> Add Character
            </h2>
            <input
              type="text"
              required
              placeholder="Character Name"
              value={charForm.name}
              onChange={(e) => setCharForm({ ...charForm, name: e.target.value })}
              className="w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
            />
            <textarea
              required
              rows={2}
              placeholder="Short description"
              value={charForm.description}
              onChange={(e) => setCharForm({ ...charForm, description: e.target.value })}
              className="w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                placeholder="Portrait URL"
                value={charForm.portraitUrl}
                onChange={(e) => setCharForm({ ...charForm, portraitUrl: e.target.value })}
                className="flex-1 rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-xs text-amber-50"
              />
              {cloudinaryReady && (
                <CloudinaryUploadButton
                  folder="characters"
                  label="Portrait"
                  onUploaded={({ url, publicId }) =>
                    setCharForm((f) => ({
                      ...f,
                      portraitUrl: url,
                      portraitPublicId: publicId,
                    }))
                  }
                  onError={showErr}
                />
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Optional Sprite Sheet URL"
                value={charForm.spriteSheetUrl}
                onChange={(e) => setCharForm({ ...charForm, spriteSheetUrl: e.target.value })}
                className="flex-1 rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-xs text-amber-50"
              />
              {cloudinaryReady && (
                <CloudinaryUploadButton
                  folder="characters"
                  label="Sheet"
                  onUploaded={({ url, publicId }) =>
                    setCharForm((f) => ({
                      ...f,
                      spriteSheetUrl: url,
                      spriteSheetPublicId: publicId,
                    }))
                  }
                  onError={showErr}
                />
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="text-[11px] text-amber-200/75">
                Frame W
                <input
                  type="number"
                  value={charForm.frameWidth}
                  onChange={(e) => setCharForm({ ...charForm, frameWidth: Number(e.target.value) })}
                  className="mt-0.5 w-full rounded-lg border border-amber-200/20 bg-[#1e0f09] px-2 py-1 text-xs text-amber-50"
                />
              </label>
              <label className="text-[11px] text-amber-200/75">
                Frame H
                <input
                  type="number"
                  value={charForm.frameHeight}
                  onChange={(e) =>
                    setCharForm({ ...charForm, frameHeight: Number(e.target.value) })
                  }
                  className="mt-0.5 w-full rounded-lg border border-amber-200/20 bg-[#1e0f09] px-2 py-1 text-xs text-amber-50"
                />
              </label>
              <label className="text-[11px] text-amber-200/75">
                Accent
                <input
                  type="color"
                  value={charForm.accentColor}
                  onChange={(e) => setCharForm({ ...charForm, accentColor: e.target.value })}
                  className="mt-0.5 h-7 w-full rounded-lg border border-amber-200/20 bg-[#1e0f09]"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-gradient-to-r from-pink-500 to-amber-500 py-2.5 text-sm font-extrabold text-white cursor-pointer"
            >
              Save Character
            </button>
          </form>

          <div className="lg:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {characters.map((c) => (
              <div
                key={c._id}
                className="flex items-start gap-3 rounded-3xl border border-amber-200/15 bg-[#331b10]/80 p-4"
              >
                <img
                  src={c.portraitUrl}
                  alt={c.name}
                  className="h-16 w-16 rounded-2xl object-cover bg-[#1e0f09]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-amber-50 truncate">{c.name}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        c.isActive
                          ? 'bg-emerald-500/20 text-emerald-200'
                          : 'bg-zinc-500/20 text-zinc-300'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-amber-100/70">{c.description}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCharacter(c)}
                      className="rounded-lg border border-amber-200/20 px-2.5 py-1 text-xs font-semibold text-amber-100 hover:bg-amber-100/10 cursor-pointer"
                    >
                      {c.isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCharacter(c._id)}
                      className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB B: Achievements */}
      {tab === 'achievements' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleCreateAchievement}
            className="rounded-3xl border border-amber-200/15 bg-[#331b10]/90 p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-amber-50 flex items-center gap-2">
              <Plus className="h-4 w-4 text-sky-400" /> Add Memory / Achievement
            </h2>
            <input
              type="text"
              required
              placeholder="Title"
              value={achForm.title}
              onChange={(e) => setAchForm({ ...achForm, title: e.target.value })}
              className="w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
            />
            <textarea
              required
              rows={2}
              placeholder="Memory description"
              value={achForm.description}
              onChange={(e) => setAchForm({ ...achForm, description: e.target.value })}
              className="w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                placeholder="Image URL"
                value={achForm.imageUrl}
                onChange={(e) => setAchForm({ ...achForm, imageUrl: e.target.value })}
                className="flex-1 rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-xs text-amber-50"
              />
              {cloudinaryReady && (
                <CloudinaryUploadButton
                  folder="achievements"
                  onUploaded={({ url, publicId }) =>
                    setAchForm((f) => ({ ...f, imageUrl: url, imagePublicId: publicId }))
                  }
                  onError={showErr}
                />
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-amber-200/80">
                Cocoa Pod Cost
                <input
                  type="number"
                  min={0}
                  value={achForm.coinCost}
                  onChange={(e) => setAchForm({ ...achForm, coinCost: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-1.5 text-sm text-amber-50"
                />
              </label>
              <label className="text-xs text-amber-200/80">
                Sort Order
                <input
                  type="number"
                  min={0}
                  value={achForm.sortOrder}
                  onChange={(e) => setAchForm({ ...achForm, sortOrder: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-1.5 text-sm text-amber-50"
                />
              </label>
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-gradient-to-r from-sky-500 to-pink-500 py-2.5 text-sm font-extrabold text-white cursor-pointer"
            >
              Save Achievement
            </button>
          </form>

          <div className="lg:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {achievements.map((a) => (
              <div
                key={a._id}
                className="flex items-start gap-3 rounded-3xl border border-amber-200/15 bg-[#331b10]/80 p-4"
              >
                <img
                  src={a.imageUrl}
                  alt={a.title}
                  className="h-16 w-20 rounded-xl object-cover bg-[#1e0f09]"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-amber-50 truncate">{a.title}</h3>
                    <span className="text-xs font-extrabold text-amber-300">{a.coinCost} pods</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-amber-100/70">{a.description}</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleAchievement(a)}
                      className="rounded-lg border border-amber-200/20 px-2.5 py-1 text-xs font-semibold text-amber-100 cursor-pointer"
                    >
                      {a.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAchievement(a._id)}
                      className="rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-200 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB C: Game Assets */}
      {tab === 'assets' && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleCreateAsset}
            className="rounded-3xl border border-amber-200/15 bg-[#331b10]/90 p-5 space-y-3"
          >
            <h2 className="font-display text-lg font-bold text-amber-50">Register Game Asset</h2>
            <input
              type="text"
              required
              placeholder="Display Name"
              value={assetForm.name}
              onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
              className="w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
            />
            <input
              type="text"
              required
              placeholder="Asset Key (e.g. cocoa-pod)"
              value={assetForm.assetKey}
              onChange={(e) => setAssetForm({ ...assetForm, assetKey: e.target.value })}
              className="w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
            />
            <select
              value={assetForm.category}
              onChange={(e) =>
                setAssetForm({
                  ...assetForm,
                  category: e.target.value as GameAsset['category'],
                })
              }
              className="w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
            >
              <option value="collectible">Collectible</option>
              <option value="decoration">Decoration</option>
              <option value="obstacle">Obstacle</option>
              <option value="background">Background</option>
              <option value="character">Character</option>
            </select>
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                placeholder="Image URL"
                value={assetForm.imageUrl}
                onChange={(e) => setAssetForm({ ...assetForm, imageUrl: e.target.value })}
                className="flex-1 rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-xs text-amber-50"
              />
              {cloudinaryReady && (
                <CloudinaryUploadButton
                  folder="game-assets"
                  onUploaded={({ url, publicId }) =>
                    setAssetForm((f) => ({ ...f, imageUrl: url, imagePublicId: publicId }))
                  }
                  onError={showErr}
                />
              )}
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 py-2.5 text-sm font-extrabold text-white cursor-pointer"
            >
              Register Asset
            </button>
          </form>

          <div className="lg:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {assets.length === 0 ? (
              <div className="col-span-2 rounded-3xl border border-amber-200/15 bg-[#331b10]/70 p-8 text-center text-sm text-amber-100/70">
                No custom game assets registered yet. The game uses its built-in chocolate &amp;
                cocoa sprites by default.
              </div>
            ) : (
              assets.map((asset) => (
                <div
                  key={asset._id}
                  className="flex items-center gap-3 rounded-3xl border border-amber-200/15 bg-[#331b10]/80 p-4"
                >
                  <img
                    src={asset.imageUrl}
                    alt={asset.name}
                    className="h-14 w-14 rounded-xl object-contain bg-[#1e0f09] p-1"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-amber-50 truncate">{asset.name}</h3>
                    <p className="text-xs text-amber-200/70">
                      {asset.category} • <code>{asset.assetKey}</code>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAsset(asset._id)}
                    className="rounded-lg bg-rose-500/20 p-2 text-rose-200 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB D: Player Progress */}
      {tab === 'progress' && (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-amber-200/15 bg-[#331b10]/90 p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-amber-50">Player Snapshot</h2>
            <p className="text-sm text-amber-100/85">
              Cocoa Pod Balance:{' '}
              <strong className="text-amber-300">{progress?.coinBalance ?? 0}</strong>
            </p>
            <p className="text-sm text-amber-100/85">
              Selected Character:{' '}
              <strong>
                {typeof progress?.selectedCharacterId === 'object' && progress?.selectedCharacterId
                  ? progress.selectedCharacterId.name
                  : 'Default'}
              </strong>
            </p>
            <p className="text-sm text-amber-100/85">
              Unlocked Achievements:{' '}
              <strong>{progress?.unlockedAchievements?.length ?? 0}</strong>
            </p>
            <p className="text-sm text-amber-100/85">
              Completed Levels:{' '}
              <strong>
                {progress?.completedLevels?.length
                  ? progress.completedLevels.join(', ')
                  : 'None yet'}
              </strong>
            </p>
          </div>

          <div className="rounded-3xl border border-amber-200/15 bg-[#331b10]/90 p-6 space-y-5">
            <div>
              <h3 className="font-display text-lg font-bold text-amber-50">Reset Cocoa Pods</h3>
              <p className="text-xs text-amber-100/70">
                Set the player&apos;s cocoa pod balance to zero or a custom amount.
              </p>
              <div className="mt-3 flex gap-2">
                <input
                  type="number"
                  min={0}
                  value={resetCoinValue}
                  onChange={(e) => setResetCoinValue(Number(e.target.value))}
                  className="w-28 rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
                />
                <button
                  type="button"
                  onClick={handleResetCoins}
                  className="rounded-full bg-amber-600 px-5 py-2 text-xs font-extrabold text-white hover:bg-amber-500 cursor-pointer"
                >
                  Apply Balance
                </button>
              </div>
            </div>

            <div className="border-t border-amber-200/15 pt-4">
              <h3 className="font-display text-lg font-bold text-rose-200">Reset Full Game</h3>
              <p className="text-xs text-amber-100/70">
                Resets coins, completed levels, selected character, and unlocked achievements. Keeps
                all uploaded characters and achievement definitions intact.
              </p>
              <button
                type="button"
                onClick={() => setConfirmResetGame(true)}
                className="mt-3 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-rose-500 cursor-pointer"
              >
                Reset Player Progress
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB E: Personalisation Settings */}
      {tab === 'settings' && siteSettings && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-6 max-w-2xl rounded-3xl border border-amber-200/15 bg-[#331b10]/90 p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-amber-50">
            Gift Personalisation &amp; PIN
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="text-xs font-bold text-amber-200/80">
              Recipient Name
              <input
                type="text"
                value={siteSettings.recipientName}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, recipientName: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
              />
            </label>
            <label className="text-xs font-bold text-amber-200/80">
              New 4-Digit Player PIN (leave blank to keep current)
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="mt-1 w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
              />
            </label>
          </div>
          <label className="block text-xs font-bold text-amber-200/80">
            Landing Page Heading
            <input
              type="text"
              value={siteSettings.heading}
              onChange={(e) => setSiteSettings({ ...siteSettings, heading: e.target.value })}
              className="mt-1 w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
            />
          </label>
          <label className="block text-xs font-bold text-amber-200/80">
            Introductory Gift Message
            <textarea
              rows={3}
              value={siteSettings.introMessage}
              onChange={(e) => setSiteSettings({ ...siteSettings, introMessage: e.target.value })}
              className="mt-1 w-full rounded-xl border border-amber-200/20 bg-[#1e0f09] px-3 py-2 text-sm text-amber-50"
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-gradient-to-r from-pink-500 to-amber-500 px-6 py-2.5 text-sm font-extrabold text-white cursor-pointer"
          >
            Save Personalisation
          </button>
        </form>
      )}

      <ConfirmDialog
        open={confirmResetGame}
        danger
        title="Reset All Player Progress?"
        message="This will set cocoa pods to 0, clear completed levels, and re-lock all achievements. Uploaded characters and achievement definitions will NOT be deleted."
        confirmLabel="Yes, Reset Progress"
        onConfirm={handleResetGame}
        onCancel={() => setConfirmResetGame(false)}
      />
    </div>
  );
}
