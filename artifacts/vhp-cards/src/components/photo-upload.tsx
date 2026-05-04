import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, UserCircle } from "lucide-react";

const MAX_SIZE_MB = 100;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

interface PhotoUploadProps {
  value: string;
  onChange: (v: string) => void;
}

export function PhotoUpload({ value, onChange }: PhotoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/jpg"].includes(file.type)) {
      alert("Sirf PNG ya JPG photo upload karein.");
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      alert(`File size ${MAX_SIZE_MB}MB se kam honi chahiye.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      onChange((ev.target?.result as string) || "");
    };
    reader.readAsDataURL(file);

    if (inputRef.current) inputRef.current.value = "";
  };

  const handleRemove = () => {
    onChange("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="w-28 h-32 rounded-md overflow-hidden border-2 border-dashed border-primary/40 bg-muted flex items-center justify-center cursor-pointer hover:border-primary transition-colors"
        style={{ background: value ? "white" : undefined }}
        onClick={() => inputRef.current?.click()}
      >
        {value ? (
          <img src={value} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <UserCircle className="w-10 h-10" />
            <span className="text-xs text-center px-1">Click to upload</span>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
          <Upload className="w-4 h-4 mr-1" />
          {value ? "Change" : "Upload"} Photo
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={handleRemove}>
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <p className="text-[11px] text-muted-foreground text-center">
        PNG ya JPG • Max {MAX_SIZE_MB}MB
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
