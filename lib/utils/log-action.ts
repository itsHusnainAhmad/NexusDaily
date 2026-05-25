import { createClient } from '@/lib/supabase/admin';

export type LogAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'RESTORE' | 'PUBLISH' | 'DRAFT' | 'LOGIN' | 'LOGOUT' | 'BULK_DELETE' | 'EXPORT' | 'EMPTY_TRASH' | 'TOGGLE_FLAG' | 'BAN' | 'UNBAN';
export type LogResource = 'articles' | 'akhbar' | 'categories' | 'ads' | 'media' | 'subscribers' | 'users' | 'backups' | 'trash' | 'system';

interface LogPayload {
  userEmail: string;
  action: LogAction;
  resource: LogResource;
  resourceId?: string;
  details?: string;
  page?: string;
}

export async function logAction(payload: LogPayload): Promise<void> {
  try {
    const supabase = createClient();
    await supabase.from('activity_logs').insert({
      user_email: payload.userEmail,
      action: payload.action,
      resource: payload.resource,
      resource_id: payload.resourceId ?? null,
      details: payload.details ?? null,
      page: payload.page ?? null,
    });
  } catch (e: any) {
    // Logging should never crash the main process — but we need to see the errors
    console.error('[LogAction Error]:', e?.message || e);
  }
}
