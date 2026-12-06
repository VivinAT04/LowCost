import { Platform } from 'react-native';

const origins = {
  web: process.env.EXPO_PUBLIC_API_URL_WEB,
  ios: process.env.EXPO_PUBLIC_API_URL_IOS,
  android: process.env.EXPO_PUBLIC_API_URL_ANDROID,
};

export const coverageModules = ['before-pay', 'park-free', 'no-scam', 'free-instead'] as const;
export type CoverageModule = (typeof coverageModules)[number];
type DataStatus = 'fresh' | 'stale' | 'partial' | 'unavailable';
type CoverageSource = { id: string; observed_at: string | null; verified_at: string | null };
export type CoverageItem = {
  module: CoverageModule;
  enabled: boolean;
  coverage: string[];
  data_status: DataStatus;
  sources: CoverageSource[];
};

function configuredOrigin(): string | undefined {
  const value = origins[Platform.OS as keyof typeof origins];
  if (!value) return;
  try {
    const url = new URL(value);
    const local = ['localhost', '127.0.0.1', '[::1]', '10.0.2.2'].includes(url.hostname);
    if (
      (url.protocol === 'https:' || (url.protocol === 'http:' && (local || __DEV__)))
      && !url.username && !url.password && url.pathname === '/' && !url.search && !url.hash
    ) return url.origin;
  } catch {
    return;
  }
}

export const apiOrigin = configuredOrigin();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isModule(value: unknown): value is CoverageModule {
  return coverageModules.some(module => module === value);
}

function isStatus(value: unknown): value is DataStatus {
  return value === 'fresh' || value === 'stale' || value === 'partial' || value === 'unavailable';
}

function isSource(value: unknown): value is CoverageSource {
  return isRecord(value) && typeof value.id === 'string'
    && (value.observed_at === null || typeof value.observed_at === 'string')
    && (value.verified_at === null || typeof value.verified_at === 'string');
}

function isCoverageItem(value: unknown): value is CoverageItem {
  return isRecord(value) && isModule(value.module) && typeof value.enabled === 'boolean'
    && isStatus(value.data_status) && Array.isArray(value.coverage)
    && value.coverage.every(item => typeof item === 'string')
    && Array.isArray(value.sources) && value.sources.every(isSource);
}

async function getJson(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(`${apiOrigin}${path}`, {
    signal,
    headers: { Accept: 'application/json' },
    credentials: 'omit',
  });
  if (!response.ok) throw new Error('API request unsuccessful');
  return response.json();
}

export async function getServiceSnapshot(signal: AbortSignal): Promise<CoverageItem[]> {
  if (!apiOrigin) throw new Error('API origin unavailable');
  const [health, coverage] = await Promise.all([
    getJson('/healthz', signal),
    getJson('/api/v1/coverage', signal),
  ]);
  if (!isRecord(health) || health.status !== 'ok' || !isRecord(coverage)
    || typeof coverage.request_id !== 'string' || !Array.isArray(coverage.modules)
    || !coverage.modules.every(isCoverageItem)
    || coverage.modules.length !== coverageModules.length
    || new Set(coverage.modules.map(item => item.module)).size !== coverageModules.length
  ) {
    throw new Error('Unexpected API response');
  }
  return coverage.modules;
}
