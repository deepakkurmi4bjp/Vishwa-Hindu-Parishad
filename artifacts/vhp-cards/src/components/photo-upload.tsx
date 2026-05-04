import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, UserCircle, Loader2 } from "lucide-react";

const MAX_SIZE_MB = 100;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

interface PhotoUploadProps {
  value: string;
  onChange: (v: string) => void;
}

function removeBackgroundCanvas(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) { resolve(url); return; }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const w = canvas.width;
      const h = canvas.height;

      // Sample background color from all 4 corners
      const corners = [
        [0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1],
        [Math.floor(w / 2), 0], [0, Math.floor(h / 2)],
      ];

      let bgR = 0, bgG = 0, bgB = 0;
      corners.forEach(([x, y]) => {
        const idx = (y * w + x) * 4;
        bgR += data[idx]! / corners.length;
        bgG += data[idx + 1]! / corners.length;
        bgB += data[idx + 2]! / corners.length;
      });

      // Flood-fill from edges to mark background pixels
      const TOLERANCE = 40;
      const visited = new Uint8Array(w * h);
      const queue: number[] = [];

      const isBackground = (r: number, g: number, b: number) => {
        return Math.sqrt(
          (r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2
        ) < TOLERANCE;
      };

      // Seed from all edge pixels
      for (let x = 0; x < w; x++) {
        for (const y of [0, h - 1]) {
          const idx = y * w + x;
          const p = idx * 4;
          if (!visited[idx] && isBackground(data[p]!, data[p + 1]!, data[p + 2]!)) {
            visited[idx] = 1;
            queue.push(idx);
          }
        }
      }
      for (let y = 0; y < h; y++) {
        for (const x of [0, w - 1]) {
          const idx = y * w + x;
          const p = idx * 4;
          if (!visited[idx] && isBackground(data[p]!, data[p + 1]!, data[p + 2]!)) {
            visited[idx] = 1;
            queue.push(idx);
          }
        }
      }

      // BFS flood fill
      const neighbors = [-1, 1, -w, w];
      while (queue.length > 0) {
        const idx = queue.pop()!;
        const p = idx * 4;
        data[p + 3] = 0; // Make transparent

        for (const n of neighbors) {
          const nIdx = idx + n;
          if (nIdx < 0 || nIdx >= w * h) continue;
          if (visited[nIdx]) continue;
          const np = nIdx * 4;
          if (isBackground(data[np]!, data[np + 1]!, data[np + 2]!)) {
            visited[nIdx] = 1;
            queue.push(nIdx);
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
      const result = canvas.toDataURL("image/png");
      URL.revokeObjectURL(url);
      resolve(result);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image load failed"));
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
      const result = await removeBackgroundCanvas(file);
      onChange(result);
    } catch {
      // Fallback: use original image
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
          ${processing
            ? "border-primary/60 bg-primary/5 cursor-wait"
            : "border-primary/40 bg-muted hover:border-primary"
          }`}
        style={{ background: value ? "white" : undefined }}
        onClick={() => !processing && inputRef.current?.click()}
      >
        {processing ? (
          <div className="flex flex-col items-center gap-2 text-primary">
            <Loader2 className="w-8 h-8 animate-spin" />
            <span className="text-[10px] text-center px-1 font-medium">
              Background<br />हटाया जा रहा है...
            </span>
          </div>
        ) : value ? (
          <img
            src={value}
            alt="Preview"
            className="w-full h-full object-contain"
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
