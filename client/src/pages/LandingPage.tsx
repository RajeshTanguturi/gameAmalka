import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Heart, Lock, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, ApiError } from '../services/api';
import { CocoaPodIcon } from '../components/CocoaPodIcon';

const SPARKLES = [
  { top: '12%', left: '10%', color: 'bg-pink-400', delay: 0 },
  { top: '18%', right: '14%', color: 'bg-sky-400', delay: 0.6 },
  { top: '72%', left: '8%', color: 'bg-emerald-400', delay: 1.1 },
  { top: '78%', right: '10%', color: 'bg-amber-300', delay: 1.7 },
  { top: '42%', left: '6%', color: 'bg-rose-300', delay: 0.9 },
  { top: '48%', right: '7%', color: 'bg-amber-200', delay: 1.4 },
];

export function LandingPage() {
  const { settings, playerAuthenticated, setPlayerAuthenticated, refreshProgress } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'gift' | 'opening' | 'pin'>('gift');
  const [digits, setDigits] = useState(['', '', '', '']);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (playerAuthenticated) {
      navigate('/characters', { replace: true });
    }
  }, [playerAuthenticated, navigate]);

  const handleOpenGift = () => {
    setStep('opening');
    setTimeout(() => {
      setStep('pin');
      setTimeout(() => inputRefs.current[0]?.focus(), 120);
    }, 850);
  };

  const handleDigitChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    setError(null);

    if (clean && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pin = digits.join('');
    if (pin.length !== 4) {
      setError('Please enter all 4 digits of your gift PIN.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await api.verifyPin(pin);
      setPlayerAuthenticated(true);
      await refreshProgress();
      navigate('/characters');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Could not verify PIN right now. Please try again.');
      }
      setDigits(['', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const heading = settings?.heading || 'A Magical Cocoa & Forest Present for Amálka';
  const introMessage =
    settings?.introMessage ||
    'Unwrap this enchanted adventure filled with woodland magic, Powerpuff sparkle, and sweet cocoa treasures crafted especially for you.';
  const ribbonText = settings?.themeSettings?.ribbonText || 'Made with Love & Cocoa Magic';
  const giftNote =
    settings?.themeSettings?.giftNote || 'Tap the ribboned gift box to begin your adventure!';
  const pinPrompt =
    settings?.themeSettings?.pinPrompt || 'Enter your secret 4-digit gift PIN to step inside';

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-10">
      {/* Magical forest & chocolate ambient glows */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-amber-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-80 w-80 rounded-full bg-pink-500/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-0 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />

      {/* Floating sparkles */}
      {SPARKLES.map((sp, i) => (
        <motion.div
          key={i}
          className={`pointer-events-none absolute h-2.5 w-2.5 rounded-full ${sp.color} blur-[0.5px]`}
          style={{ top: sp.top, left: sp.left, right: sp.right }}
          animate={{ y: [0, -14, 0], opacity: [0.35, 0.95, 0.35], scale: [0.85, 1.25, 0.85] }}
          transition={{ duration: 3.8, repeat: Infinity, delay: sp.delay }}
        />
      ))}

      <div className="relative z-10 w-full max-w-2xl text-center">
        {/* Top ribbon pill */}
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-[#3a1f14]/90 px-4 py-1.5 text-xs font-bold tracking-wide text-amber-200 shadow-lg"
        >
          <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-400" />
          <span>{ribbonText}</span>
          <CocoaPodIcon className="h-4 w-4" />
        </motion.div>

        <AnimatePresence mode="wait">
          {step !== 'pin' ? (
            <motion.div
              key="gift-stage"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.08, filter: 'blur(6px)' }}
              transition={{ duration: 0.5 }}
              className="rounded-[2.2rem] border border-amber-200/20 bg-gradient-to-b from-[#3d2115]/90 to-[#25130b]/95 p-7 sm:p-10 shadow-2xl backdrop-blur-md"
            >
              {/* Animated Gift Box */}
              <div className="relative mx-auto mb-7 flex h-48 w-48 items-center justify-center">
                {/* Decorative cocoa pods & leaves */}
                <motion.div
                  animate={{ rotate: [-6, 6, -6] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  className="absolute -left-6 bottom-6 flex items-center gap-1 rounded-full bg-emerald-900/70 px-2.5 py-1 ring-1 ring-emerald-400/40"
                >
                  <CocoaPodIcon className="h-5 w-5" />
                  <span className="text-[11px] font-bold text-emerald-200">Cocoa</span>
                </motion.div>
                <motion.div
                  animate={{ rotate: [6, -6, 6] }}
                  transition={{ duration: 4.5, repeat: Infinity }}
                  className="absolute -right-5 top-8 flex items-center gap-1 rounded-full bg-pink-900/70 px-2.5 py-1 ring-1 ring-pink-400/40"
                >
                  <Sparkles className="h-4 w-4 text-pink-300" />
                  <span className="text-[11px] font-bold text-pink-200">Magic</span>
                </motion.div>

                {/* Gift Box SVG / CSS Sculpture */}
                <motion.button
                  type="button"
                  onClick={handleOpenGift}
                  aria-label="Open Gift Box"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  animate={
                    step === 'opening'
                      ? { scale: [1, 1.15, 0.95, 1.2], rotate: [0, -4, 4, 0] }
                      : { y: [0, -8, 0] }
                  }
                  transition={
                    step === 'opening'
                      ? { duration: 0.8 }
                      : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="relative flex h-36 w-36 cursor-pointer flex-col items-center justify-end focus:outline-none"
                >
                  {/* Lid */}
                  <motion.div
                    animate={
                      step === 'opening'
                        ? { y: -38, rotate: -14, opacity: 0 }
                        : { y: 0, rotate: 0, opacity: 1 }
                    }
                    transition={{ duration: 0.55 }}
                    className="relative z-20 h-9 w-40 rounded-2xl border-2 border-amber-200/40 bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 shadow-lg"
                  >
                    {/* Ribbon Bow */}
                    <div className="absolute -top-5 left-1/2 flex -translate-x-1/2 items-center">
                      <span className="h-6 w-7 -rotate-12 rounded-full border-4 border-pink-400 bg-pink-500/40" />
                      <span className="-mx-1.5 z-10 h-4 w-4 rounded-full bg-pink-300 shadow" />
                      <span className="h-6 w-7 rotate-12 rounded-full border-4 border-pink-400 bg-pink-500/40" />
                    </div>
                    <div className="mx-auto h-full w-6 bg-gradient-to-b from-pink-400 to-rose-500" />
                  </motion.div>

                  {/* Box Body */}
                  <div className="relative z-10 -mt-1 flex h-24 w-36 items-center justify-center rounded-b-2xl border-2 border-amber-200/30 bg-gradient-to-b from-[#6d371e] to-[#4a2211] shadow-xl">
                    <div className="h-full w-6 bg-gradient-to-b from-pink-500 to-rose-600" />
                    <Gift className="absolute h-7 w-7 text-amber-100/90 drop-shadow" />
                  </div>
                </motion.button>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight text-amber-50">
                {heading}
              </h1>
              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-amber-100/85">
                {introMessage}
              </p>
              <p className="mt-3 text-xs font-semibold text-amber-300/80">{giftNote}</p>

              <div className="mt-8 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenGift}
                  disabled={step === 'opening'}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-pink-500 via-amber-500 to-emerald-500 px-8 py-4 text-base font-extrabold text-white shadow-xl shadow-pink-950/50 transition hover:scale-[1.03] hover:brightness-110 active:scale-95 cursor-pointer disabled:opacity-70"
                >
                  <Sparkles className="h-5 w-5" />
                  <span>{step === 'opening' ? 'Unwrapping...' : 'Enter the Game'}</span>
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="pin-stage"
              onSubmit={handlePinSubmit}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
              className="mx-auto max-w-md rounded-[2.2rem] border border-amber-200/20 bg-gradient-to-b from-[#3d2115]/95 to-[#25130b]/95 p-8 shadow-2xl backdrop-blur-md"
            >
              <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500/30 to-amber-500/30 ring-1 ring-pink-300/40">
                <Lock className="h-8 w-8 text-amber-200" />
              </div>

              <h2 className="font-display text-2xl font-bold text-amber-50">
                Unlock Your Present
              </h2>
              <p className="mt-2 text-sm text-amber-100/80">{pinPrompt}</p>

              <div className="mt-7 flex justify-center gap-3">
                {digits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="password"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    aria-label={`PIN digit ${idx + 1}`}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="h-16 w-14 rounded-2xl border-2 border-amber-200/25 bg-[#1b0d07]/90 text-center text-2xl font-extrabold text-amber-100 shadow-inner outline-none transition focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30"
                  />
                ))}
              </div>

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="mt-4 rounded-xl bg-rose-500/20 px-4 py-2.5 text-sm font-semibold text-rose-200 ring-1 ring-rose-400/40"
                >
                  {error}
                </motion.p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-7 w-full rounded-full bg-gradient-to-r from-pink-500 to-amber-500 py-3.5 text-base font-extrabold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Checking Lock...' : 'Unwrap & Play'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep('gift');
                  setError(null);
                  setDigits(['', '', '', '']);
                }}
                className="mt-4 text-xs font-semibold text-amber-200/70 hover:text-amber-100 cursor-pointer"
              >
                ← Back to Gift Box
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
