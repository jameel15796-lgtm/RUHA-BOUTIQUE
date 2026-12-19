import type { WorkerEnv } from '../types';

/**
 * Server-ONLY Supabase REST helper using `SUPABASE_SERVICE_ROLE_KEY`.
 * NEVER import this module inside `src/` (web) or `mobile/` (Flutter).
 */
export async function supabaseAdminRequest(
  env: WorkerEnv,
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const baseUrl = env.SUPABASE_URL.replace(/\/$/, '');
  const headers = new Headers(init.headers);
  headers.set('apikey', env.SUPABASE_SERVICE_ROLE_KEY);
  headers.set('Authorization', `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(`${baseUrl}${path}`, { ...init, headers });
}

export async function writeAuditLog(
  env: WorkerEnv,
  entry: {
    actorId: string | null;
    action: string;
    entityType: string;
    entityId?: string;
    metadata?: Record<string, unknown>;
  },
): Promise<void> {
  await supabaseAdminRequest(env, '/rest/v1/audit_logs', {
    method: 'POST',
    body: JSON.stringify({
      actor_id: entry.actorId,
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId ?? null,
      metadata: entry.metadata ?? {},
    }),
  });
}
