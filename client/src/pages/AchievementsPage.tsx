import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Sparkles, Trophy, CheckCircle2 } from 'lucide-react';
import { api, ApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Achievement } from '../types';
import { CocoaPodIcon } from '../components/CocoaPodIcon';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function AchievementsPage() {
  const { updateLocalCoinBalance, refreshProgress } = useAuth();

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [coinBalance, setCoinBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null
  );
  const [confirmTarget, setConfirmTarget] = useState<Achievement | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  const loadAchievements = async () => {
    try {
      const res = await api.getAchievements();
      setAchievements(res.achievements);
      setCoinBalance(res.coinBalance);
      updateLocalCoinBalance(res.coinBalance);
    } catch {
      setMessage({ type: 'error', text: 'Could not load your memory album.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAchievements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCardClick = (ach: Achievement) => {
    setMessage(null);
    if (ach.unlocked) return;

    if (coinBalance < ach.coinCost) {
      const needed = ach.coinCost - coinBalance;
      setMessage({
        type: 'error',
        text: `You need ${needed} more cocoa pod${needed === 1 ? '' : 's'} to unlock "${ach.title}". Hop back into Cocoa Meadow to collect more!`,
      });
      return;
    }

    setConfirmTarget(ach);
  };

  const handleConfirmUnlock = async () => {
    if (!confirmTarget) return;
    setUnlocking(true);
    setMessage(null);
    try {
      const res = await api.unlockAchievement(confirmTarget._id);
      setCoinBalance(res.coinBalance);
      updateLocalCoinBalance(res.coinBalance);
      setAchievements((prev) =>
        prev.map((a) => (a._id === confirmTarget._id ? { ...a, unlocked: true } : a))
      );
      await refreshProgress();
      setMessage({
        type: 'success',
        text: `Unlocked "${confirmTarget.title}"!`,
      });
      setConfirmTarget(null);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Could not unlock memory.',
      });
      setConfirmTarget(null);
    } finally {
      setUnlocking(false);
    }
  };

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-3.5 py-1 text-xs font-bold text-sky-200 ring-1 ring-sky-400/40">
            <Trophy className="h-3.5 w-3.5" />
            Memory Album
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-amber-50">
            Special Memories &amp; Keepsakes
          </h1>
          <p className="mt-1 text-sm text-amber-100/75">
            Spend your collected cocoa pods to reveal full-colour keepsakes ({unlockedCount}/
            {achievements.length} unlocked).
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-amber-300/30 bg-[#3a1f14] px-5 py-3 shadow-lg">
          <CocoaPodIcon className="h-6 w-6" />
          <div className="text-left">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-amber-200/70">
              Available Balance
            </span>
            <span className="text-xl font-extrabold text-amber-100 tabular-nums">
              {coinBalance} Pods
            </span>
          </div>
        </div>
      </div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-6 rounded-2xl px-4 py-3 text-sm font-semibold ring-1 ${
            message.type === 'success'
              ? 'bg-emerald-500/20 text-emerald-200 ring-emerald-400/40'
              : 'bg-rose-500/20 text-rose-200 ring-rose-400/40'
          }`}
        >
          {message.text}
        </motion.div>
      )}

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-3xl border border-amber-200/10 bg-[#351c11]/60"
            />
          ))}
        </div>
      ) : achievements.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-amber-200/15 bg-[#351c11]/70 p-10 text-center">
          <p className="text-amber-100/80">
            No memories have been added yet. Ask the administrator to upload some!
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((ach, idx) => {
            const isUnlocked = Boolean(ach.unlocked);
            return (
              <motion.div
                key={ach._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => handleCardClick(ach)}
                role={isUnlocked ? undefined : 'button'}
                tabIndex={isUnlocked ? undefined : 0}
                onKeyDown={(e) => {
                  if (!isUnlocked && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    handleCardClick(ach);
                  }
                }}
                className={`group overflow-hidden rounded-[2rem] border bg-[#331b10]/90 shadow-xl transition-all ${
                  isUnlocked
                    ? 'border-amber-300/50 shadow-amber-900/30'
                    : 'cursor-pointer border-amber-200/15 hover:-translate-y-1 hover:border-pink-400/50'
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1b0d07]">
                  <img
                    src={ach.imageUrl}
                    alt={ach.title}
                    loading="lazy"
                    className={`h-full w-full object-cover transition-all duration-700 ${
                      isUnlocked
                        ? 'grayscale-0 scale-100'
                        : 'grayscale brightness-75 group-hover:scale-105'
                    }`}
                  />

                  {!isUnlocked ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 p-4 text-center backdrop-blur-[1px]">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#2b150c]/90 ring-2 ring-amber-300/50 shadow-lg">
                        <Lock className="h-6 w-6 text-amber-200" />
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#2b150c]/95 px-3.5 py-1 text-xs font-extrabold text-amber-200 ring-1 ring-amber-300/40">
                        <CocoaPodIcon className="h-4 w-4" />
                        {ach.coinCost} Cocoa Pods
                      </span>
                    </div>
                  ) : (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-3 py-1 text-xs font-bold text-white shadow">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Unlocked
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-amber-50">
                      {ach.title}
                    </h2>
                    {isUnlocked && <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-amber-100/75">
                    {ach.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={`Unlock "${confirmTarget?.title}"?`}
        message={`This will spend ${confirmTarget?.coinCost ?? 0} cocoa pods from your balance to reveal this memory in full colour forever.`}
        confirmLabel="Unlock Memory"
        busy={unlocking}
        onConfirm={handleConfirmUnlock}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
