import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Trophy, Gamepad2, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CocoaPodIcon } from './CocoaPodIcon';
import { api } from '../services/api';

export function Navbar() {
  const { playerAuthenticated, progress, settings, setPlayerAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!playerAuthenticated) return null;

  const isActive = (path: string) => location.pathname === path;

  const handleLock = async () => {
    await api.logoutPlayer().catch(() => {});
    setPlayerAuthenticated(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-amber-200/15 bg-[#24120a]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link
          to="/characters"
          className="flex items-center gap-2.5 text-amber-100 hover:text-pink-200 transition-colors"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 via-amber-500 to-emerald-500 shadow-md shadow-pink-950/40">
            <Sparkles className="h-5 w-5 text-white" />
          </span>
          <div className="leading-tight">
            <span className="font-display text-base sm:text-lg font-bold tracking-tight block">
              {settings?.recipientName ? `${settings.recipientName}'s Gift` : "Amálka's Gift"}
            </span>
            <span className="text-[11px] text-amber-200/70 hidden sm:block">
              Cocoa Kingdom Adventure
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/characters"
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-sm font-semibold transition ${
              isActive('/characters')
                ? 'bg-pink-500/25 text-pink-200 ring-1 ring-pink-400/50'
                : 'text-amber-100/80 hover:bg-amber-100/10'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden md:inline">Heroes</span>
          </Link>

          <Link
            to="/play"
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-sm font-semibold transition ${
              isActive('/play')
                ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50'
                : 'text-amber-100/80 hover:bg-amber-100/10'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            <span>Play</span>
          </Link>

          <Link
            to="/achievements"
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-sm font-semibold transition ${
              isActive('/achievements')
                ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50'
                : 'text-amber-100/80 hover:bg-amber-100/10'
            }`}
          >
            <Trophy className="h-4 w-4" />
            <span className="hidden sm:inline">Memories</span>
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1.5 rounded-full bg-amber-950/90 px-3 py-1.5 ring-1 ring-amber-400/35 shadow-inner"
            title="Cocoa Pod Balance"
          >
            <CocoaPodIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="text-sm font-extrabold text-amber-200 tabular-nums">
              {progress?.coinBalance ?? 0}
            </span>
          </div>

          <Link
            to="/admin"
            className="rounded-full p-2 text-amber-200/60 hover:bg-amber-100/10 hover:text-amber-100 transition"
            title="Admin Dashboard"
            aria-label="Admin Dashboard"
          >
            <Shield className="h-4 w-4" />
          </Link>

          <button
            onClick={handleLock}
            className="rounded-full p-2 text-amber-200/60 hover:bg-rose-500/20 hover:text-rose-200 transition cursor-pointer"
            title="Lock Gift"
            aria-label="Lock Gift"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
