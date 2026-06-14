import { useEffect } from 'react';
import { api } from '../lib/api';
import { useAuthStore } from '../store/auth';

export const useAuthBootstrap = () => {
  const { accessToken, setUser, setStatus, clear } = useAuthStore();

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (!accessToken) {
        setStatus('unauthenticated');
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        if (alive) {
          setUser(data.user);
          setStatus('authenticated');
        }
      } catch {
        if (alive) clear();
      }
    };
    load();
    return () => {
      alive = false;
    };
  }, [accessToken, setUser, setStatus, clear]);
};

export const useAuth = () => {
  const user = useAuthStore((s) => s.user);
  const status = useAuthStore((s) => s.status);
  return { user, status, isAuthenticated: !!user };
};
