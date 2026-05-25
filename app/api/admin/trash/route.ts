import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

const MEDIA_BUCKETS = ['article-images', 'ads', 'akhbar-pages'];

interface TrashItem {
  id: string;
  title: string;
  type: string;
  deleted_at: string;
  resource: string;
  preview_url?: string;
}

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || 'all';

  const items: TrashItem[] = [];

  if (type === 'all' || type === 'articles') {
    const { data } = await supabase.from('articles').select('id, title, category, deleted_at, image_url').not('deleted_at', 'is', null);
    if (data) items.push(...data.map((d: Record<string, unknown>) => ({ id: d.id as string, title: (d.title as string) || '', type: (d.category as string) || '', deleted_at: d.deleted_at as string, resource: 'articles', preview_url: (d.image_url as string) || undefined })));
  }

  if (type === 'all' || type === 'categories') {
    const { data, error } = await supabase.from('categories').select('id, label, slug, deleted_at').not('deleted_at', 'is', null);
    if (!error && data) items.push(...data.map((d: Record<string, unknown>) => ({ id: d.id as string, title: (d.label as string) || '', type: (d.slug as string) || '', deleted_at: d.deleted_at as string, resource: 'categories' })));
    // If error 42703 (column doesn't exist), silently skip categories trash
  }

  if (type === 'all' || type === 'subscribers') {
    const { data, error } = await supabase.from('subscribers').select('id, name, phone').eq('is_active', false);
    if (!error && data) {
      items.push(...data.map((d: Record<string, unknown>) => ({ 
        id: d.id as string, 
        title: (d.name as string) || '', 
        type: (d.phone as string) || '', 
        deleted_at: new Date().toISOString(), // Fallback date since we are using is_active
        resource: 'subscribers' 
      })));
    }
  }

  if (type === 'all' || type === 'ads') {
    const { data, error } = await supabase.from('ads').select('id, slot, image_url, created_at').eq('is_active', false);
    if (!error && data) {
      items.push(...data.map((d: Record<string, unknown>) => ({
        id: d.id as string,
        title: (d.slot as string) || '',
        type: 'ad',
        deleted_at: (d.created_at as string) || new Date().toISOString(),
        resource: 'ads',
        preview_url: (d.image_url as string) || undefined
      })));
    }
  }

  if (type === 'all' || type === 'contacts') {
    const { data, error } = await supabase.from('contacts').select('id, name, message, deleted_at').not('deleted_at', 'is', null);
    if (!error && data) {
      items.push(...data.map((d: Record<string, unknown>) => ({
        id: d.id as string,
        title: (d.name as string) || '',
        type: ((d.message as string) || '').substring(0, 30) + '...',
        deleted_at: d.deleted_at as string,
        resource: 'contacts'
      })));
    }
  }

  if (type === 'all' || type === 'akhbar') {
    const { data, error } = await supabase.from('akhbar_editions').select('id, title, city, deleted_at').not('deleted_at', 'is', null);
    if (!error && data) {
      items.push(...data.map((d: Record<string, unknown>) => ({
        id: d.id as string,
        title: (d.title as string) || '',
        type: (d.city as string) || '',
        deleted_at: d.deleted_at as string,
        resource: 'akhbar'
      })));
    }
  }

  // Fetch trashed media files from storage
  if (type === 'all' || type === 'media') {
    for (const bucket of MEDIA_BUCKETS) {
      const { data, error } = await supabase.storage.from(bucket).list('trash', {
        sortBy: { column: 'created_at', order: 'desc' }
      });
      if (!error && data) {
        data
          .filter((f: any) => f.name && f.name !== '.emptyFolderPlaceholder')
          .forEach((f: any) => {
            const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(`trash/${f.name}`);
            items.push({
              id: `${bucket}::trash/${f.name}`,
              title: f.name,
              type: f.metadata?.mimetype || 'file',
              deleted_at: f.created_at || new Date().toISOString(),
              resource: 'media',
              preview_url: publicUrl
            });
          });
      }
    }
  }

  items.sort((a, b) => new Date(b.deleted_at).getTime() - new Date(a.deleted_at).getTime());

  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const { action, ids, resource } = await request.json(); // action: restore | empty

  if (!ids || ids.length === 0) return NextResponse.json({ success: true });

  if (resource === 'media') {
    // Media files use storage, not database
    for (const id of ids) {
      // id format: "bucket::trash/filename"
      const [bucket, path] = id.split('::');
      if (!bucket || !path) continue;
      const fileName = path.replace('trash/', '');

      if (action === 'restore') {
        await supabase.storage.from(bucket).move(`trash/${fileName}`, fileName);
      } else if (action === 'empty' || action === 'delete_permanently') {
        await supabase.storage.from(bucket).remove([`trash/${fileName}`]);
      }
    }
    return NextResponse.json({ success: true });
  }

  if (action === 'restore') {
    // Determine restore state based on resource
    let updatePayload: any = {};
    if (resource === 'articles') updatePayload = { deleted_at: null, status: 'draft' };
    else if (resource === 'categories') updatePayload = { deleted_at: null, is_active: false };
    else if (resource === 'subscribers') updatePayload = { is_active: true };
    else if (resource === 'contacts') updatePayload = { deleted_at: null, status: 'unread' };
    else if (resource === 'akhbar') updatePayload = { deleted_at: null, is_published: false };
    else if (resource === 'ads') updatePayload = { is_active: true };
    
    const tableMap: Record<string, string> = {
      'akhbar': 'akhbar_editions'
    };
    const tableName = tableMap[resource] || resource;
    
    // Bulk restore
    await supabase.from(tableName).update(updatePayload).in('id', ids);
    return NextResponse.json({ success: true });
  }

  if (action === 'empty' || action === 'delete_permanently') {
    const tableMap: Record<string, string> = {
      'akhbar': 'akhbar_editions'
    };
    const tableName = tableMap[resource] || resource;
    await supabase.from(tableName).delete().in('id', ids);
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
