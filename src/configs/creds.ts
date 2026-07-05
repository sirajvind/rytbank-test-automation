import { requireEnv } from '@/configs/env.guard';

export interface UserCredentials {
  username: string;
  password: string;
}

export const creds = {
  standardUser: {
    username: requireEnv('SAUCEDEMO_USERNAME'),
    password: requireEnv('SAUCEDEMO_PASSWORD'),
  },
} as const satisfies Record<string, UserCredentials>;
