import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { LEVEL_1 } from '../game/levels/level1';
import type { PhaserGameHandle } from '../game/createPhaserGame';
import type { TouchInputState } from '../game/types';
import type { Character } from '../types';
import { CocoaPodIcon } from '../components/CocoaPodIcon';

export function GamePage() {
  const { progress, refreshProgress, updateLocalCoinBalance } = useAuth();
  const navigate = useNavigate();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameHandleRef = useRef<PhaserGameHandle | null>(null);
  const touchInputRef = useRef<TouchInputState>({ left: false, right: false, jump: false });
  const mutedRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [sessionPods, setSessionPods] = useState(0);
  const [hudBalance, setHudBalance] = useState(progress?.coinBalance ?? 0);
  const [completedStats, setCompletedStats] = useState<{
    timeMs: number;
    podsCollected: number;
    bonusAwarded: number;
  } | null>(null);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    let cancelled = false;

    async function mountGame() {
      try {
        const [charRes, assetRes, progRes, phaserMod] = await Promise.all([
          api.getCharacters(),
          api.getGameAssets(),
          api.getProgress(),
          import('../game/createPhaserGame'),
        ]);

        if (cancelled || !containerRef.current) return;

        const characters = charRes.characters;
        if (characters.length === 0) {
          setError('No active characters available. Ask the admin to enable one.');
          setLoading(false);
          return;
        }

        const selId =
          typeof progRes.progress.selectedCharacterId === 'object' &&
          progRes.progress.selectedCharacterId
            ? progRes.progress.selectedCharacterId._id
            : (progRes.progress.selectedCharacterId as string | null);

        const activeChar: Character =
          characters.find((c) => c._id === selId) || characters[0];

        const runId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setHudBalance(progRes.progress.coinBalance);

        const handle = phaserMod.createPhaserGame(containerRef.current, {
          runId,
          character: activeChar,
          assets: assetRes.assets,
          level: LEVEL_1,
          initialCoinBalance: progRes.progress.coinBalance,
          touchInput: touchInputRef.current,
          isMuted: () => mutedRef.current,
          onHudUpdate: (data) => {
            setSessionPods(data.sessionPods);
            setHudBalance(data.totalBalance);
            setPaused(data.paused);
            updateLocalCoinBalance(data.totalBalance);
          },
          onCollectPod: (podId) => {
            // Non-blocking backend sync
            api
              .collectCocoa(runId, podId, 1)
              .then((res) => {
                setHudBalance(res.coinBalance);
                updateLocalCoinBalance(res.coinBalance);
              })
              .catch(() => {});
          },
          onCheckpoint: (levelId, checkpointId) => {
            api.saveCheckpoint(levelId, checkpointId).catch(() => {});
          },
          onLevelComplete: async ({ levelId, timeMs, podsCollected }) => {
            try {
              const res = await api.completeLevel(levelId, runId, timeMs, podsCollected);
              setHudBalance(res.coinBalance);
              updateLocalCoinBalance(res.coinBalance);
              setCompletedStats({
                timeMs,
                podsCollected,
                bonusAwarded: res.bonusAwarded,
              });
              await refreshProgress();
            } catch {
              setCompletedStats({ timeMs, podsCollected, bonusAwarded: 0 });
            }
          },
        });

        gameHandleRef.current = handle;
        setLoading(false);
      } catch {
        if (!cancelled) {
          setError('Could not start the game engine. Please refresh and try again.');
          setLoading(false);
        }
      }
    }

    mountGame();

    return () => {
      cancelled = true;
      gameHandleRef.current?.destroy();
      gameHandleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTogglePause = () => {
    if (!gameHandleRef.current) return;
    const nextPaused = gameHandleRef.current.togglePause();
    setPaused(nextPaused);
  };

  const handleRestart = () => {
    setCompletedStats(null);
    setPaused(false);
    setSessionPods(0);
    gameHandleRef.current?.restart();
  };

  const setTouch = (key: keyof TouchInputState, val: boolean) => {
    touchInputRef.current[key] = val;
  };

  return (
    <div className="mx-auto flex max-w-5xl flex-col items-center px-3 py-4 sm:px-4 sm:py-6">
      {/* Compact Top HUD */}
      <div className="mb-3 flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/15 bg-[#331b10]/90 px-4 py-2.5 shadow-lg">
        <div className="flex items-center gap-3">
          <span className="font-display text-sm sm:text-base font-bold text-amber-100">
            {LEVEL_1.name}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-amber-950/90 px-2.5 py-0.5 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
            Run: +{sessionPods}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full bg-amber-950 px-3 py-1 ring-1 ring-amber-400/40">
            <CocoaPodIcon className="h-4 w-4" />
            <span className="text-sm font-extrabold text-amber-200 tabular-nums">
              {hudBalance}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="rounded-full bg-amber-100/10 p-2 text-amber-100 hover:bg-amber-100/20 cursor-pointer"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
            aria-label="Toggle Sound"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={handleTogglePause}
            className="rounded-full bg-amber-100/10 p-2 text-amber-100 hover:bg-amber-100/20 cursor-pointer"
            title="Pause / Resume (Esc)"
            aria-label="Pause or Resume"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="rounded-full bg-amber-100/10 p-2 text-amber-100 hover:bg-amber-100/20 cursor-pointer"
            title="Restart Level"
            aria-label="Restart Level"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Game Canvas Viewport */}
      <div className="relative w-full overflow-hidden rounded-3xl border-2 border-amber-200/25 bg-[#2a140c] shadow-2xl">
        {loading && (
          <div className="flex h-[360px] sm:h-[520px] flex-col items-center justify-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-pink-400 border-t-transparent" />
            <p className="text-sm font-semibold text-amber-100/80">
              Preparing Cocoa Meadow...
            </p>
          </div>
        )}

        {error && (
          <div className="flex h-[360px] flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-rose-200 font-semibold">{error}</p>
            <button
              type="button"
              onClick={() => navigate('/characters')}
              className="rounded-full bg-pink-500 px-5 py-2 text-sm font-bold text-white cursor-pointer"
            >
              Back to Heroes
            </button>
          </div>
        )}

        <div
          ref={containerRef}
          className={`w-full aspect-[16/10] ${loading || error ? 'hidden' : 'block'}`}
        />

        {/* Pause Overlay */}
        {paused && !completedStats && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/65 backdrop-blur-sm p-6 text-center">
            <h2 className="font-display text-3xl font-extrabold text-amber-50">
              Cocoa Break
            </h2>
            <p className="mt-1 text-sm text-amber-100/80">Game paused</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleTogglePause}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-sm font-bold text-white shadow-lg cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Resume
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-[#3a1f14] px-6 py-3 text-sm font-bold text-amber-100 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Restart
              </button>
            </div>
          </div>
        )}

        {/* Level Complete Overlay */}
        {completedStats && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#1c0d07]/85 backdrop-blur-md p-6 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-500/25 px-4 py-1 text-xs font-bold text-pink-200 ring-1 ring-pink-400/50">
              <Sparkles className="h-3.5 w-3.5" />
              Level Complete!
            </span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold text-amber-50">
              Sweet Victory!
            </h2>
            <p className="mt-2 text-sm text-amber-100/85">
              Collected <strong>{completedStats.podsCollected}</strong> cocoa pods in{' '}
              <strong>{(completedStats.timeMs / 1000).toFixed(1)}s</strong>
              {completedStats.bonusAwarded > 0 &&
                ` (+${completedStats.bonusAwarded} first-clear bonus!)`}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/achievements')}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-amber-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg cursor-pointer"
              >
                <Trophy className="h-4 w-4" />
                Unlock Memories
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-[#3a1f14] px-6 py-3 text-sm font-bold text-amber-100 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Touch Controls & Desktop Hint */}
      <div className="mt-4 flex w-full items-center justify-between gap-4 sm:hidden select-none">
        <div className="flex gap-3">
          <button
            type="button"
            onPointerDown={() => setTouch('left', true)}
            onPointerUp={() => setTouch('left', false)}
            onPointerLeave={() => setTouch('left', false)}
            onPointerCancel={() => setTouch('left', false)}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-200/25 bg-[#3b2013] text-amber-100 active:bg-pink-500/40"
            aria-label="Move Left"
          >
            <ArrowLeft className="h-7 w-7" />
          </button>
          <button
            type="button"
            onPointerDown={() => setTouch('right', true)}
            onPointerUp={() => setTouch('right', false)}
            onPointerLeave={() => setTouch('right', false)}
            onPointerCancel={() => setTouch('right', false)}
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-200/25 bg-[#3b2013] text-amber-100 active:bg-pink-500/40"
            aria-label="Move Right"
          >
            <ArrowRight className="h-7 w-7" />
          </button>
        </div>

        <button
          type="button"
          onPointerDown={() => setTouch('jump', true)}
          onPointerUp={() => setTouch('jump', false)}
          onPointerLeave={() => setTouch('jump', false)}
          onPointerCancel={() => setTouch('jump', false)}
          className="flex h-16 w-24 items-center justify-center gap-1 rounded-2xl border border-pink-300/40 bg-gradient-to-r from-pink-500 to-amber-500 font-bold text-white shadow-lg active:scale-95"
          aria-label="Jump"
        >
          <ArrowUp className="h-6 w-6" />
          <span>Jump</span>
        </button>
      </div>

      <p className="mt-3 hidden text-xs text-amber-200/60 sm:block">
        Controls: <strong>A / D</strong> or <strong>Arrow Keys</strong> to move •{' '}
        <strong>Space / W / Up</strong> to jump • <strong>Esc</strong> to pause
      </p>
    </div>
  );
}
