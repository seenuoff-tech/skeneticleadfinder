import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import App from './App.jsx';
import LoginPage from './pages/LoginPage.jsx';

export default function AuthGate() {
  const [user, setUser] = useState(undefined); // undefined = checking

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setUser(d?.user || null))
      .catch(() => setUser(null));

    const handleExpired = () => setUser(null);
    window.addEventListener('auth-expired', handleExpired);
    return () => window.removeEventListener('auth-expired', handleExpired);
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
  };

  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-6 h-6 animate-spin text-[#092143]" />
      </div>
    );
  }

  if (!user) return <LoginPage onAuthenticated={setUser} />;

  return <App user={user} onLogout={handleLogout} />;
}
