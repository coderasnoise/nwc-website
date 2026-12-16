import { handleContact, type ContactEnv } from '../src/lib/contact';

// Vercel Function: POST /api/contact (same handler as server.mjs on Hostinger).
const env = () => (globalThis as unknown as { process: { env: ContactEnv } }).process.env;

export function POST(request: Request) {
  return handleContact(request, env());
}
