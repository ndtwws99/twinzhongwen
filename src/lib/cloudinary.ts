import type { VocabItem } from '../types';

export const cloudinaryConfig = {
  cloudName: 'oaagraxi',
  uploadPreset: 'ndtwws99',
} as const;

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  bytes: number;
  resourceType: string;
}

/**
 * Uploads a JSON dataset (e.g., full HSK 1-6 vocabulary backup) as a raw asset
 * to Cloudinary using the configured unsigned upload preset.
 */
export async function uploadJsonToCloudinary(
  data: unknown,
  filename = 'twinzhongwen-hsk1-6-vocab.json',
): Promise<CloudinaryUploadResult> {
  const jsonText = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json' });
  const formData = new FormData();
  formData.append('file', blob, filename);
  formData.append('upload_preset', cloudinaryConfig.uploadPreset);
  formData.append('folder', 'twinzhongwen/vocab');

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/raw/upload`;
  const res = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      errText || `Cloudinary upload failed with HTTP ${res.status}.`,
    );
  }

  const payload = (await res.json()) as {
    secure_url?: string;
    public_id?: string;
    bytes?: number;
    resource_type?: string;
  };

  if (!payload.secure_url) {
    throw new Error('Cloudinary response did not include a secure_url.');
  }

  return {
    secureUrl: payload.secure_url,
    publicId: payload.public_id ?? '',
    bytes: payload.bytes ?? blob.size,
    resourceType: payload.resource_type ?? 'raw',
  };
}

/**
 * Triggers a local JSON download of the vocabulary bank.
 */
export function downloadVocabJson(
  items: VocabItem[],
  filename = 'twinzhongwen-hsk1-6-vocab.json',
): void {
  const blob = new Blob([JSON.stringify(items, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
