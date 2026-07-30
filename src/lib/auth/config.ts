import { betterAuth } from 'better-auth';
import { admin } from 'better-auth/plugins';
import { appConfig } from '@/config/app-config';
import { authDatabase } from './database';

const DEVELOPMENT_SECRET = 'neodmin-development-secret-change-before-production';
const PRODUCTION_BUILD_PHASE = 'phase-production-build';

function getAuthSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  const isProductionRuntime =
    process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== PRODUCTION_BUILD_PHASE;

  if (isProductionRuntime && (!secret || secret.length < 32)) {
    throw new Error('BETTER_AUTH_SECRET must contain at least 32 characters in production.');
  }

  return secret || DEVELOPMENT_SECRET;
}

function getAuthBaseURL():
  | string
  | {
      allowedHosts: string[];
      protocol: 'http';
      fallback: string;
    } {
  const configuredURL =
    process.env.BETTER_AUTH_URL?.trim() || process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (configuredURL) return configuredURL;

  return {
    allowedHosts: ['localhost:*', '127.0.0.1:*'],
    protocol: 'http',
    fallback: 'http://localhost:3000'
  };
}

export const auth = betterAuth({
  appName: appConfig.name,
  database: authDatabase,
  secret: getAuthSecret(),
  baseURL: getAuthBaseURL(),
  emailAndPassword: {
    enabled: true,
    disableSignUp: process.env.AUTH_ALLOW_SIGN_UP !== 'true',
    minPasswordLength: 8,
    maxPasswordLength: 128
  },
  rateLimit: {
    enabled: true,
    storage: 'database',
    window: 60,
    max: 100
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24
  },
  plugins: [
    admin({
      defaultRole: 'user',
      adminRoles: ['admin']
    })
  ]
});

export type AuthSession = typeof auth.$Infer.Session;
