'use server';
import { createClient } from '@/lib/supabase/admin';

export async function uploadMedia(formData: FormData) {
  try {
    const file = formData.get('file') as File;
    const bucket = (formData.get('bucket') as string) || 'article-images';

    if (!file) throw new Error('No file provided');

    const supabase = createClient();
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

    // Convert File to ArrayBuffer for Supabase Upload
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, buffer, {
        contentType: file.type,
        upsert: false
      });

    if (error) throw error;

    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    return { url: publicUrl };
  } catch (error: any) {
    console.error('SERVER_UPLOAD_ERROR:', error);
    return { error: error.message };
  }
}
