import { useNetworkState } from 'expo-network';
import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { apiOrigin, getServiceSnapshot, type CoverageItem } from '@/services/api';

type ServiceStatus =
  | { state: 'loading' | 'offline' | 'error' | 'unavailable' }
  | { state: 'connected'; coverage: CoverageItem[] };

const unconfigured: ServiceStatus = { state: 'unavailable' };
const ServiceContext = createContext<ServiceStatus>(unconfigured);

export function ServiceStatusProvider({ children }: PropsWithChildren) {
  const network = useNetworkState();
  const offline = network.isConnected === false;
  const [status, setStatus] = useState<ServiceStatus>(apiOrigin ? { state: 'loading' } : unconfigured);

  useEffect(() => {
    if (!apiOrigin || offline) return;

    const controller = new AbortController();
    let active = true;
    const timeout = setTimeout(() => controller.abort(), 5000);
    setStatus({ state: 'loading' });
    void getServiceSnapshot(controller.signal).then(coverage => {
      if (active) setStatus({ state: 'connected', coverage });
    }).catch(() => {
      controller.abort();
      if (active) setStatus({ state: 'error' });
    }).finally(() => clearTimeout(timeout));

    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [offline]);

  return (
    <ServiceContext.Provider value={offline ? { state: 'offline' } : status}>
      {children}
    </ServiceContext.Provider>
  );
}

export function useServiceStatus() {
  return useContext(ServiceContext);
}
