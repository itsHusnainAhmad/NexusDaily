
export function uploadWithProgress(
  file: File,
  bucket: string,
  onProgress: (percent: number) => void
): Promise<{ url?: string; error?: string }> {
  return new Promise((resolve) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('bucket', bucket);

    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const percent = Math.round((e.loaded / e.total) * 100);
        onProgress(percent);
      }
    });

    xhr.addEventListener('load', () => {
      try {
        const result = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({ url: result.url });
        } else {
          resolve({ error: result.error || 'Upload failed' });
        }
      } catch {
        resolve({ error: 'Invalid server response' });
      }
    });

    xhr.addEventListener('error', () => {
      resolve({ error: 'Network error during upload' });
    });

    xhr.addEventListener('abort', () => {
      resolve({ error: 'Upload cancelled' });
    });

    xhr.open('POST', '/api/media/upload');
    xhr.send(formData);
  });
}
