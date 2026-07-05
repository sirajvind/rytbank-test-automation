import { requireEnv } from '@/configs/env.guard';

export const urls = {
  uiBaseUrl: requireEnv('UI_BASE_URL'),
  apiBaseUrl: requireEnv('API_BASE_URL'),
} as const;
