import { createClient } from 'npm:@supabase/supabase-js@2';
import { handleRequest } from './handler.js';

Deno.serve((req: Request) => handleRequest(req, { env: (k: string) => Deno.env.get(k), createClient }));
