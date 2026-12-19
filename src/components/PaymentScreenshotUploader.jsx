import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  formatBytes,
  validateAndCompressScreenshot,
} from '../lib/imageCompression';

export default function PaymentScreenshotUploader({
  value,
  onChange,
  uploadProgress = 0,
  uploadStatus = 'idle', // 'idle' | 'uploading' | 'uploaded' | 'error'
  uploadError = '',
  disabled = false,
}) {
  const inputRef = useRef(null);
  const [compressing, setCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (value?.previewUrl) {
        URL.revokeObjectURL(value.previewUrl);
      }
    };
  }, [value]);

  const handleFileSelect = async (file) => {
    if (!file) return;
    setError('');
    setCompressing(true);
    setCompressionProgress(5);

    try {
      const result = await validateAndCompressScreenshot(file, (pct) => {
        setCompressionProgress(pct);
      });
      if (value?.previewUrl) {
        URL.revokeObjectURL(value.previewUrl);
      }
      onChange(result);
    } catch (err) {
      setError(err?.message || 'Failed to process screenshot.');
      onChange(null);
    } finally {
      setCompressing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    if (value?.previewUrl) {
      URL.revokeObjectURL(value.previewUrl);
    }
    setError('');
    setCompressionProgress(0);
    onChange(null);
  };

  const displayError = uploadError || error;

  return (
    <div className="flex flex-col gap-2.5">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        disabled={disabled || compressing}
        onChange={(e) => handleFileSelect(e.target.files?.[0])}
        className="hidden"
      />

      {!value && !compressing && (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="w-full bg-white border border-dashed border-[#090909]/30 hover:border-[#FF3193] rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer transition-colors disabled:opacity-50"
        >
          <UploadCloud className="w-6 h-6 text-[#FF3193]" />
          <span className="font-mono-meta text-[10px] tracking-[0.12em] uppercase font-bold text-[#090909]">
            UPLOAD UPI PAYMENT SCREENSHOT
          </span>
          <span className="text-[11px] text-[#999999]">
            JPG, JPEG, PNG or WEBP · Max 10 MB (Auto-compressed below 1 MB)
          </span>
        </button>
      )}

      {compressing && (
        <div className="bg-white border border-[#090909]/15 rounded-2xl p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-2 font-mono-meta text-[10px] uppercase font-bold text-[#090909]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF3193]" />
              OPTIMIZING SCREENSHOT...
            </span>
            <span className="font-mono-meta text-[10px] text-[#2447E8]">
              {compressionProgress}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-[#F4F2EE] rounded-full overflow-hidden">
            <div
              style={{ width: `${compressionProgress}%` }}
              className="h-full bg-[#FF3193] transition-all duration-200"
            />
          </div>
        </div>
      )}

      {value && !compressing && (
        <div className="bg-white border border-[#090909]/15 rounded-2xl p-3.5 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <img
              src={value.previewUrl}
              alt="Compressed UPI payment screenshot preview"
              className="w-16 h-20 object-cover rounded-xl border border-[#090909]/10 shrink-0 bg-[#F4F2EE]"
            />

            <div className="flex-1 min-w-0 text-xs">
              <p className="font-mono-meta text-[10px] font-bold uppercase text-[#090909] truncate">
                {value.originalName}
              </p>

              <div className="mt-1.5 space-y-0.5 font-mono-meta text-[10px] text-[#666666]">
                <p>Original: {formatBytes(value.originalSize)}</p>
                <p className="text-[#090909] font-bold">
                  Compressed: {formatBytes(value.compressedSize)}{' '}
                  {value.compressionPercent > 0 && (
                    <span className="text-[#2447E8]">
                      (-{value.compressionPercent}%)
                    </span>
                  )}
                </p>
                <p className="text-[#090909]/75">
                  {value.width}×{value.height}px ·{' '}
                  {uploadStatus === 'uploading'
                    ? `Uploading ${uploadProgress}%`
                    : uploadStatus === 'uploaded'
                    ? 'Uploaded'
                    : 'Status: Ready to upload'}
                </p>
              </div>
            </div>
          </div>

          {uploadStatus === 'uploading' && (
            <div className="w-full h-1.5 bg-[#F4F2EE] rounded-full overflow-hidden">
              <div
                style={{ width: `${uploadProgress}%` }}
                className="h-full bg-[#2447E8] transition-all duration-150"
              />
            </div>
          )}

          {uploadStatus === 'uploaded' ? (
            <div className="flex items-center gap-1.5 font-mono-meta text-[10px] uppercase text-emerald-700 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>SCREENSHOT UPLOADED SECURELY</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 pt-1 border-t border-[#090909]/10">
              <button
                type="button"
                disabled={disabled || uploadStatus === 'uploading'}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 font-mono-meta text-[10px] uppercase text-[#090909] hover:text-[#2447E8] cursor-pointer disabled:opacity-40"
              >
                <RefreshCw className="w-3 h-3" />
                <span>REPLACE</span>
              </button>
              <span className="text-[#090909]/20">·</span>
              <button
                type="button"
                disabled={disabled || uploadStatus === 'uploading'}
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 font-mono-meta text-[10px] uppercase text-[#FF3193] hover:opacity-75 cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3 h-3" />
                <span>REMOVE</span>
              </button>
            </div>
          )}
        </div>
      )}

      {displayError && (
        <div className="flex items-start gap-2 bg-[#FF3193]/10 border border-[#FF3193]/30 rounded-xl px-3 py-2 text-[#090909]">
          <AlertCircle className="w-4 h-4 text-[#FF3193] shrink-0 mt-0.5" />
          <p className="font-mono-meta text-[10px] leading-relaxed">
            {displayError}
          </p>
        </div>
      )}
    </div>
  );
}
