import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedPlayerRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { CharacterSelectPage } from './pages/CharacterSelectPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { AdminPage } from './pages/AdminPage';

const LazyGamePage = lazy(() =>
  import('./pages/GamePage').then((m) => ({ default: m.GamePage }))
);

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-pink-400 border-t-transparent" />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route
                path="/characters"
                element={
                  <ProtectedPlayerRoute>
                    <CharacterSelectPage />
                  </ProtectedPlayerRoute>
                }
              />
              <Route
                path="/play"
                element={
                  <ProtectedPlayerRoute>
                    <Suspense fallback={<PageLoader />}>
                      <LazyGamePage />
                    </Suspense>
                  </ProtectedPlayerRoute>
                }
              />
              <Route
                path="/achievements"
                element={
                  <ProtectedPlayerRoute>
                    <AchievementsPage />
                  </ProtectedPlayerRoute>
                }
              />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
