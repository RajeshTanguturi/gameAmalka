import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { api, ApiError } from '../services/api';

interface CloudinaryUploadButtonProps {
  folder: 'characters' | 'achievements' | 'game-assets';
  label?: string;
  onUploaded: (result: { url: string; publicId: string }) => void;
  onError?: (msg: string) => void;
}

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export function CloudinaryUploadButton({
  folder,
  label = 'Upload Image',
  onUploaded,
  onError,
}: CloudinaryUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      onError?.('Please select a PNG, JPG, or WebP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      onError?.('Image must be 5 MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      const sign = await api.adminSignUpload(folder);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', sign.apiKey);
      formData.append('timestamp', String(sign.timestamp));
      formData.append('signature', sign.signature);
      formData.append('folder', sign.folder);
      formData.append('allowed_formats', sign.allowedFormats.join(','));

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );
      const data = await uploadRes.json();
      if (!uploadRes.ok || !data.secure_url) {
        throw new Error(data.error?.message || 'Cloudinary upload failed');
      }

      onUploaded({ url: data.secure_url, publicId: data.public_id });
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : 'Upload failed';
      onError?.(msg);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200/25 bg-[#2a150c] px-3 py-2 text-xs font-bold text-amber-100 hover:bg-amber-100/10 cursor-pointer disabled:opacity-50"
      >
        <Upload className="h-3.5 w-3.5" />
        <span>{uploading ? 'Uploading...' : label}</span>
      </button>
    </>
  );
}
