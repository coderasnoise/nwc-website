import { handleContact, type ContactEnv } from '../../src/lib/contact';

// Cloudflare Pages Function: POST /api/contact
export const onRequestPost = ({ request, env }: { request: Request; env: ContactEnv }) => handleContact(request, env);
