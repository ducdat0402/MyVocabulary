import { decode as decodeBase64 } from 'base64-arraybuffer';

import { supabase } from './client';

/**
 * Storage path convention: <userId>/<wordId>.<ext>
 * Public URLs are short-lived signed URLs (1h) since the buckets are private.
 */

const IMAGE_BUCKET = 'mv-images';
const AUDIO_BUCKET = 'mv-audio';
const SIGNED_URL_TTL_S = 60 * 60;

export async function uploadUserAudio(params: {
  userId: string;
  wordId: string;
  fileUri: string;
  base64: string;
  mime?: string;
}): Promise<string> {
  const ext = inferExt(params.fileUri, params.mime);
  const path = `${params.userId}/${params.wordId}.${ext}`;
  const buffer = decodeBase64(params.base64);
  const { error } = await supabase.storage
    .from(AUDIO_BUCKET)
    .upload(path, buffer, {
      contentType: params.mime ?? 'audio/m4a',
      upsert: true,
    });
  if (error) throw error;
  return path;
}

export async function uploadUserImage(params: {
  userId: string;
  wordId: string;
  base64: string;
  mime?: string;
  ext?: string;
}): Promise<string> {
  const ext = params.ext ?? 'jpg';
  const path = `${params.userId}/${params.wordId}.${ext}`;
  const buffer = decodeBase64(params.base64);
  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(path, buffer, {
      contentType: params.mime ?? `image/${ext}`,
      upsert: true,
    });
  if (error) throw error;
  return path;
}

export async function getSignedAudioUrl(path: string): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from(AUDIO_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_S);
  if (error) return null;
  return data.signedUrl;
}

export async function getSignedImageUrl(path: string): Promise<string | null> {
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_S);
  if (error) return null;
  return data.signedUrl;
}

function inferExt(uri: string, mime?: string): string {
  const m = uri.match(/\.([a-zA-Z0-9]+)(\?|$)/);
  if (m && m[1]) return m[1].toLowerCase();
  if (mime?.includes('m4a') || mime?.includes('mp4a')) return 'm4a';
  if (mime?.includes('caf')) return 'caf';
  if (mime?.includes('mpeg') || mime?.includes('mp3')) return 'mp3';
  return 'm4a';
}
