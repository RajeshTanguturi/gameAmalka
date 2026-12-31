import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

export const PERMITTED_FOLDERS = ['characters', 'achievements', 'game-assets'] as const;
export type PermittedFolder = (typeof PERMITTED_FOLDERS)[number];

export const PERMITTED_FORMATS = ['png', 'jpg', 'jpeg', 'webp'];
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

export function createSignedUploadParams(folder: PermittedFolder) {
  if (!isCloudinaryConfigured()) {
    throw new Error('Cloudinary is not configured on the server.');
  }

  const timestamp = Math.round(Date.now() / 1000);
  const fullFolder = `game-amalka/${folder}`;

  // Server-enforced transformation & upload constraints (never accept arbitrary client params)
  const paramsToSign: Record<string, string | number> = {
    timestamp,
    folder: fullFolder,
    allowed_formats: PERMITTED_FORMATS.join(','),
  };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    env.cloudinary.apiSecret
  );

  return {
    signature,
    timestamp,
    cloudName: env.cloudinary.cloudName,
    apiKey: env.cloudinary.apiKey,
    folder: fullFolder,
    allowedFormats: PERMITTED_FORMATS,
    maxFileSize: MAX_UPLOAD_BYTES,
  };
}

export function buildVariantUrls(publicId: string) {
  if (!publicId || !isCloudinaryConfigured()) {
    return null;
  }
  return {
    thumbnail: cloudinary.url(publicId, {
      width: 320,
      height: 320,
      crop: 'limit',
      fetch_format: 'webp',
      quality: 'auto',
      secure: true,
    }),
    game: cloudinary.url(publicId, {
      width: 1024,
      height: 1024,
      crop: 'limit',
      fetch_format: 'webp',
      quality: 'auto',
      secure: true,
    }),
  };
}

export async function deleteCloudinaryAsset(publicId: string): Promise<void> {
  if (!publicId || !isCloudinaryConfigured()) return;
  await cloudinary.uploader.destroy(publicId, { invalidate: true });
}

export { cloudinary };
