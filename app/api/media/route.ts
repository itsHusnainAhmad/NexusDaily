import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/admin';

const BUCKETS = ['article-images', 'ads', 'akhbar-pages'];

// GET: list all files across buckets (or trashed files with ?trash=true)
export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const listTrash = searchParams.get('trash') === 'true';
  const allMedia: any[] = [];

  try {
    for (const bucket of BUCKETS) {
      if (listTrash) {
        // List files inside the trash/ subfolder
        const { data, error } = await supabase.storage.from(bucket).list('trash', {
          sortBy: { column: 'created_at', order: 'desc' }
        });
        if (error || !data) continue;

        const trashFiles = data
          .filter((file: any) => file.name && file.name !== '.emptyFolderPlaceholder')
          .map((file: any) => {
            const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(`trash/${file.name}`);
            return {
              ...file,
              bucket,
              url: publicUrl,
              type: file.metadata?.mimetype || 'image/jpeg',
              id: `${bucket}/trash/${file.name}`,
              trashName: file.name,
            };
          });
        allMedia.push(...trashFiles);
      } else {
        // List files in root (exclude trash/ folder)
        const { data, error } = await supabase.storage.from(bucket).list('', {
          sortBy: { column: 'created_at', order: 'desc' }
        });

        if (error) {
          console.error(`[MediaAPI] Error listing ${bucket}:`, error);
          continue;
        }

        const filesWithUrls = data
          .filter((file: any) => file.name && file.name !== '.emptyFolderPlaceholder' && file.name !== 'trash')
          .map((file: any) => {
            const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(file.name);
            return {
              ...file,
              bucket,
              url: publicUrl,
              type: file.metadata?.mimetype || 'image/jpeg',
              id: `${bucket}/${file.name}`
            };
          });

        allMedia.push(...filesWithUrls);
      }
    }

    // Sort all media by creation date descending
    allMedia.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return NextResponse.json(allMedia);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: soft-delete (move to trash/) or permanent delete
export async function DELETE(request: NextRequest) {
  const supabase = createClient();
  const { searchParams } = new URL(request.url);
  const bucket = searchParams.get('bucket');
  const name = searchParams.get('name');
  const isPermanent = searchParams.get('permanent') === 'true';

  if (!bucket || !name) {
    return NextResponse.json({ error: 'Bucket and Name are required' }, { status: 400 });
  }

  try {
    if (isPermanent) {
      // Actually remove the file (from trash/ folder or root)
      const { error } = await supabase.storage.from(bucket).remove([name]);
      if (error) throw error;
    } else {
      // Soft delete: move to trash/ subfolder
      const trashPath = `trash/${name}`;
      const { error } = await supabase.storage.from(bucket).move(name, trashPath);
      if (error) throw error;
    }
    return NextResponse.json({ success: true, permanent: isPermanent });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: re-upload a file (used by Undo after delete)
export async function POST(request: NextRequest) {
  const supabase = createClient();

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const bucket = formData.get('bucket') as string;

    if (!file || !bucket) {
      return NextResponse.json({ error: 'File and bucket are required' }, { status: 400 });
    }

    const { error } = await supabase.storage.from(bucket).upload(file.name, file, {
      upsert: true,
      contentType: file.type,
    });

    if (error) throw error;
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
