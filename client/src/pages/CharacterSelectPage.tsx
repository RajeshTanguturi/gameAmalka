import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Gamepad2, Sparkles, Trophy } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Character } from '../types';

export function CharacterSelectPage() {
  const { progress, refreshProgress, settings } = useAuth();
  const navigate = useNavigate();

  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.getCharacters();
        if (!active) return;
        setCharacters(res.characters);

        const currentSelected =
          typeof progress?.selectedCharacterId === 'object' && progress.selectedCharacterId
            ? progress.selectedCharacterId._id
            : (progress?.selectedCharacterId as string | null);

        if (currentSelected && res.characters.some((c) => c._id === currentSelected)) {
          setSelectedId(currentSelected);
        } else if (res.characters.length > 0) {
          setSelectedId(res.characters[0]._id);
        }
      } catch {
        if (active) setError('Could not load characters. Please refresh.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [progress?.selectedCharacterId]);

  const handleSelect = async (char: Character) => {
    setSelectedId(char._id);
    setSaving(true);
    setError(null);
    try {
      await api.selectCharacter(char._id);
      await refreshProgress();
    } catch {
      setError('Failed to save your character choice.');
    } finally {
      setSaving(false);
    }
  };

  const handlePlay = async () => {
    if (selectedId) {
      await api.selectCharacter(selectedId).catch(() => {});
      await refreshProgress();
    }
    navigate('/play');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-500/20 px-3.5 py-1 text-xs font-bold text-pink-200 ring-1 ring-pink-400/40">
          <Sparkles className="h-3.5 w-3.5" />
          Choose Your Hero
        </span>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-amber-50">
          Who Will Explore {settings?.themeSettings?.worldTitle || 'Cocoa Meadow'}?
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm sm:text-base text-amber-100/75">
          Pick your favorite companion for today&apos;s chocolate adventure. You can switch anytime!
        </p>
      </motion.div>

      {error && (
        <div className="mx-auto mt-6 max-w-md rounded-2xl bg-rose-500/20 px-4 py-3 text-center text-sm font-semibold text-rose-200 ring-1 ring-rose-400/40">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-3xl border border-amber-200/10 bg-[#351c11]/60"
            />
          ))}
        </div>
      ) : characters.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-amber-200/15 bg-[#351c11]/70 p-10 text-center">
          <p className="text-amber-100/80">No active characters found. Ask the admin to enable one!</p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {characters.map((char, index) => {
            const isSelected = selectedId === char._id;
            return (
              <motion.button
                key={char._id}
                type="button"
                onClick={() => handleSelect(char)}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.98 }}
                className={`group relative flex flex-col items-center rounded-[2rem] border p-5 text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'border-amber-300/80 bg-gradient-to-b from-[#4f2a1a] to-[#2c150c] shadow-2xl shadow-amber-900/40 ring-2 ring-pink-400/60'
                    : 'border-amber-200/15 bg-[#331b10]/75 hover:border-amber-200/40 hover:bg-[#3e2114]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="selected-pill"
                    className="absolute -top-3 right-4 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-pink-500 to-amber-500 px-3 py-1 text-xs font-extrabold text-white shadow-md"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Selected
                  </motion.span>
                )}

                <motion.div
                  animate={isSelected ? { y: [0, -6, 0] } : { y: 0 }}
                  transition={
                    isSelected ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } : undefined
                  }
                  className="relative mt-2 h-36 w-36 overflow-hidden rounded-3xl border-2 border-amber-100/20 bg-[#1e0f09] p-1 shadow-inner"
                  style={{
                    boxShadow: isSelected ? `0 0 28px ${char.accentColor}55` : undefined,
                  }}
                >
                  <img
                    src={char.portraitUrl}
                    alt={char.name}
                    className="h-full w-full rounded-2xl object-cover"
                    loading="lazy"
                  />
                </motion.div>

                <h2 className="mt-4 font-display text-xl font-bold text-amber-50">
                  {char.name}
                </h2>
                <p className="mt-2 line-clamp-3 text-xs sm:text-sm leading-relaxed text-amber-100/75">
                  {char.description}
                </p>

                <div
                  className="mt-4 h-1.5 w-14 rounded-full opacity-80"
                  style={{ backgroundColor: char.accentColor || '#f472b6' }}
                />
              </motion.button>
            );
          })}
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={handlePlay}
          disabled={!selectedId || saving}
          className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 px-8 py-4 text-base font-extrabold text-white shadow-xl transition hover:scale-[1.03] hover:brightness-110 active:scale-95 cursor-pointer disabled:opacity-50"
        >
          <Gamepad2 className="h-5 w-5" />
          <span>Enter Cocoa Kingdom</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/achievements')}
          className="inline-flex items-center gap-2 rounded-full border border-amber-200/25 bg-[#381d12]/80 px-6 py-4 text-sm font-bold text-amber-100 transition hover:bg-[#492718] cursor-pointer"
        >
          <Trophy className="h-4 w-4 text-amber-300" />
          <span>View Memory Album</span>
        </button>
      </div>
    </div>
  );
}
