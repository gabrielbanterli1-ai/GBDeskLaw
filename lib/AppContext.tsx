import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Prazo, Audiencia } from './types';
import * as store from './store';
import { requestNotificationPermission } from './notifications';

interface AppContextValue {
  prazos: Prazo[];
  audiencias: Audiencia[];
  loading: boolean;
  refreshPrazos: () => Promise<void>;
  refreshAudiencias: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  prazos: [],
  audiencias: [],
  loading: true,
  refreshPrazos: async () => {},
  refreshAudiencias: async () => {},
  refreshAll: async () => {},
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [prazos, setPrazos] = useState<Prazo[]>([]);
  const [audiencias, setAudiencias] = useState<Audiencia[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshPrazos = useCallback(async () => {
    const data = await store.getPrazos();
    setPrazos(data);
  }, []);

  const refreshAudiencias = useCallback(async () => {
    const data = await store.getAudiencias();
    setAudiencias(data);
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshPrazos(), refreshAudiencias()]);
  }, [refreshPrazos, refreshAudiencias]);

  useEffect(() => {
    const init = async () => {
      await requestNotificationPermission();
      await refreshAll();
      setLoading(false);
    };
    init();
  }, [refreshAll]);

  return (
    <AppContext.Provider value={{ prazos, audiencias, loading, refreshPrazos, refreshAudiencias, refreshAll }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  return useContext(AppContext);
}
