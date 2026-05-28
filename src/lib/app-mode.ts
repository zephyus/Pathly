import type { AppMode } from './types';

export const APP_MODE = (process.env.NEXT_PUBLIC_APP_MODE === 'live' ? 'live' : 'demo') as AppMode;

function hasConfiguredValue(value: string | undefined) {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized.length > 0 && !normalized.includes('placeholder');
}

export function isLiveMode() {
  return APP_MODE === 'live';
}

export function hasLiveServicesConfigured() {
  return Boolean(
    hasConfiguredValue(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
      hasConfiguredValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
      hasConfiguredValue(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function getAppModeLabel() {
  return isLiveMode() ? 'live mode' : 'demo mode';
}

export function getLoginHref() {
  return isLiveMode() ? '/auth/login' : '/demo-access';
}

export function getRegisterHref() {
  return isLiveMode() ? '/auth/register' : '/demo-access';
}
