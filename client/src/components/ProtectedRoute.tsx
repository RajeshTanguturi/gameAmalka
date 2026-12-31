import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedPlayerRoute({ children }: { children: React.ReactNode }) {
  const { loading, playerAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-pink-400 border-t-transparent" />
      </div>
    );
  }

  if (!playerAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
