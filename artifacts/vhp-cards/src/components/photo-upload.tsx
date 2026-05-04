import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, UserCircle, Loader2 } from "lucide-react";

const MAX_SIZE_MB = 100;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

interface PhotoUploadProps {
  value: string;
  onChange: (v: string) => void;
}

export function PhotoUpload({ value, onChange }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!["image/png", "image/jpeg", "image/jpg"].includes(file.type)) {
      setError("Sirf PNG ya JPG photo upload karein.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError(`File size ${MAX_SIZE_MB}MB se kam honi chahiye.`);
      return;
    }

    setProcessing(true);
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const resultBlob = await removeBackground(file, {
        output: { format: "image/png", quality: 0.9 },
        proxyToWorker: false,
        model: "small",
      });

      const reader = new FileReader();
      reader.onload = (ev) => {
        onChange((ev.target?.result as string) || "");
        setProcessing(false);
      };
      reader.readAsDataURL(resultBlob);
    } catch {
      // fallback: use original image without background removal
      const reader = new FileReader();
      reader.onload = (ev) => {
        onChange((ev.target?.result as string) || "");
        setProcessing(false);
      };
      reader.readAsDataURL(file);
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
        className={`w-28 h-32 rounded-md overflow-hidden border-2 border-dashed flex items-center justify-center cursor-pointer transition-colors relative
          ${processing ? "border-primary/60 bg-primary/5" : "border-primary/40 bg-muted hover:border-primary"}`}
        onClick={() => !processing && inputRef.current?.click()}
        style={{ background: value ? "white" : undefined }}
      >
        {processing ? (
          <div className="flex flex-col items-center gap-2 text-primary">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="text-[10px] text-center px-1 font-medium">Background<br />हटाया जा रहा है...</span>
          </div>
        ) : value ? (
          <img
            src={value}
            alt="Preview"
            className="w-full h-full object-contain"
            style={{ background: "white" }}
          />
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

      {processing && (
        <p className="text-[11px] text-primary font-medium text-center">AI background remove kar raha hai...</p>
      )}

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => !processing && inputRef.current?.click()}
          disabled={processing}
        >
          {processing ? (
            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
          ) : (
            <Upload className="w-4 h-4 mr-1" />
          )}
          {value ? "Change" : "Upload"} Photo
        </Button>
        {value && !processing && (
          <Button type="button" variant="ghost" size="sm" onClick={handleRemove}>
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <p className="text-[11px] text-muted-foreground text-center">
        PNG ya JPG • Max {MAX_SIZE_MB}MB<br />
        <span className="text-primary/70 font-medium">✨ Auto background remove</span>
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/jpg"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
