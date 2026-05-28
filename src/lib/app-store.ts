'use client';

import { APP_MODE, getAppModeLabel, isLiveMode } from './app-mode';
import { useDemoData, useDemoSession } from './demo-store';
import { useLiveData, useLiveSession } from './live-store';

export function useAppSession() {
  const demoSession = useDemoSession();
  const liveSession = useLiveSession();

  return isLiveMode()
    ? { ...liveSession, mode: APP_MODE, modeLabel: getAppModeLabel() }
    : { ...demoSession, mode: APP_MODE, modeLabel: getAppModeLabel() };
}

export function useAppData() {
  const demoData = useDemoData();
  const liveData = useLiveData();

  return isLiveMode()
    ? { ...liveData, mode: APP_MODE, modeLabel: getAppModeLabel() }
    : { ...demoData, mode: APP_MODE, modeLabel: getAppModeLabel(), loading: false };
}
