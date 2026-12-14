import React, { useRef, useState } from 'react';
import { Camera, Trash2, AlertCircle } from 'lucide-react';

interface AvatarUploadProps {
  currentAvatar?: string;
  name: string;
  onAvatarChange: (dataUrl: string | undefined) => void;
}

export const AvatarUpload: React.FC<AvatarUploadProps> = ({
  currentAvatar,
  name,
  onAvatarChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const getInitials = (n?: string): string => {
    if (!n) return 'U';
    const parts = n.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Resize to at most 256 px maintaining aspect ratio
        const maxDimension = 256;
        let { width, height } = img;

        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setError('Failed to process image canvas.');
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

        // Calculate data URL size in bytes: ~ length * 0.75
        const approxBytes = Math.round(dataUrl.length * 0.75);
        const maxBytes = 200 * 1024; // 200 KB limit

        if (approxBytes > maxBytes) {
          setError(
            `Image is too large (${Math.round(approxBytes / 1024)} KB). Photo must be under 200 KB after compression.`
          );
          return;
        }

        onAvatarChange(dataUrl);
      };
      img.onerror = () => setError('Could not load image file.');
      img.src = event.target?.result as string;
    };
    reader.onerror = () => setError('Error reading file.');
    reader.readAsDataURL(file);

    // Reset input value so same file can be re-selected if desired
    e.target.value = '';
  };

  const handleRemove = () => {
    setError(null);
    onAvatarChange(undefined);
  };

  return (
    <div className="flex flex-col items-center sm:items-start gap-4">
      <div className="relative group">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-teal-primary/20 shadow-sm flex items-center justify-center bg-teal-primary text-white text-2xl font-bold">
          {currentAvatar ? (
            <img src={currentAvatar} alt={name} className="w-full h-full object-cover" />
          ) : (
            <span>{getInitials(name)}</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="absolute bottom-0 right-0 p-2 rounded-full bg-teal-primary text-white hover:bg-teal-hover shadow-md transition transform hover:scale-105"
          title="Upload new photo (auto-resized to 256px, max 200KB)"
          aria-label="Upload profile photo"
        >
          <Camera size={14} />
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
        >
          Change Photo
        </button>

        {currentAvatar && (
          <button
            type="button"
            onClick={handleRemove}
            className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition"
            title="Remove photo and use initials"
            aria-label="Remove photo"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>

      <p className="text-[11px] text-gray-400 text-center sm:text-left">
        Resized to 256 px • Max 200 KB stored
      </p>

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-rose-600 font-medium bg-rose-50 p-2 rounded-lg border border-rose-200">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
