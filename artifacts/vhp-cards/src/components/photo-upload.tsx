import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, UserCircle, Loader2 } from "lucide-react";

const MAX_SIZE_MB = 20;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
const TARGET_WIDTH = 400;
const TARGET_HEIGHT = 500;
const JPEG_QUALITY = 0.88;

interface PhotoUploadProps {
  value: string;
  onChange: (v: string) => void;
}

function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      let { width, height } = img;

      const ratio = Math.min(TARGET_WIDTH / width, TARGET_HEIGHT / height, 1);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { reject(new Error("Canvas not supported")); return; }

      ctx.drawImage(img, 0, 0, width, height);
      const result = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
      URL.revokeObjectURL(url);
      resolve(result);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image failed to load"));
    };
    img.src = url;
  });
}

export function PhotoUpload({ value, onChange }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(file.type)) {
      setError("Sirf PNG, JPG ya WebP upload karein.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError(`File ${MAX_SIZE_MB}MB se chhoti honi chahiye.`);
      return;
    }

    setProcessing(true);
    try {
      const compressed = await compressImage(file);
      onChange(compressed);
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => onChange((ev.target?.result as string) || "");
      reader.readAsDataURL(file);
    } finally {
      setProcessing(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = () => {
    onChange("");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`w-28 h-32 rounded-md overflow-hidden border-2 border-dashed flex items-center justify-center cursor-pointer transition-colors
          ${processing ? "border-primary/40 bg-primary/5 cursor-wait" : "border-primary/40 bg-muted hover:border-primary"}`}
        onClick={() => !processing && inputRef.current?.click()}
      >
        {processing ? (
          <div className="flex flex-col items-center gap-1 text-primary">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="text-[10px]">Processing...</span>
          </div>
        ) : value ? (
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <UserCircle className="w-10 h-10" />
            <span className="text-xs text-center px-1">Click to upload</span>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-destructive text-center max-w-[140px]">{error}</p>
      )}

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={processing}
          onClick={() => !processing && inputRef.current?.click()}
        >
          {processing ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Upload className="w-4 h-4 mr-1" />}
          {value ? "Change" : "Upload"} Photo
        </Button>
        {value && !processing && (
          <Button type="button" variant="ghost" size="sm" onClick={handleRemove}>
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <p className="text-[11px] text-muted-foreground text-center">
        PNG / JPG • Max {MAX_SIZE_MB}MB<br />
        <span className="text-primary/70 font-medium">Auto-resized for card</span>
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
