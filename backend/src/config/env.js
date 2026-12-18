import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const required = ['MONGO_URI', 'JWT_SECRET'];

// Fail fast at startup instead of failing on the first request.
export function assertEnv() {
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

export const config = {
  get port() {
    return Number(process.env.PORT) || 5000;
  },
  get mongoUri() {
    return process.env.MONGO_URI;
  },
  get jwtSecret() {
    return process.env.JWT_SECRET;
  },
  get jwtExpiresIn() {
    return process.env.JWT_EXPIRES_IN || '7d';
  },
  /**
   * Frontend URL(s) allowed by CORS. Comma-separated, so one backend can serve
   * both local development and the deployed site:
   *   CLIENT_ORIGIN=http://localhost:5173,https://applytrack.netlify.app
   */
  get clientOrigins() {
    return (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean);
  },
  get isTest() {
    return process.env.NODE_ENV === 'test';
  },
};
