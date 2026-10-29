'use server';

import { requireRole } from '@/server/auth-guard';
import {
  ALLOWED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  storeImage,
} from '@/server/services/storage';

export type UploadResult =
  { ok: true; url: string } | { ok: false; error: string };

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  try {
    await requireRole('editor');
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0)
    return { ok: false, error: 'Escolha um arquivo de imagem.' };
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      ok: false,
      error: 'Formato não suportado. Use JPG, PNG, WebP, AVIF ou GIF.',
    };
  }
  if (file.size > MAX_UPLOAD_BYTES)
    return { ok: false, error: 'A imagem deve ter no máximo 8 MB.' };

  try {
    return { ok: true, url: await storeImage(file) };
  } catch (error) {
    console.error(error);
    return {
      ok: false,
      error: (error as Error).message || 'Não foi possível enviar a imagem.',
    };
  }
}
