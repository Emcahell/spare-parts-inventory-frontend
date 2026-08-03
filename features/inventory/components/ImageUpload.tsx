import { useRef, useEffect, useState } from "react";
import Image from "next/image";
import { Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormLabel } from "@/components/ui/form";

interface ImageUploadProps {
  initialImageUrl?: string | null;
  isEdit?: boolean;
  onImageChange?: (file: File | null) => void;
}

export function ImageUpload({
  initialImageUrl,
  isEdit = false,
  onImageChange,
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialImageUrl ?? null
  );

  useEffect(() => {
    setPreviewUrl(initialImageUrl ?? null);
  }, [initialImageUrl]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    onImageChange?.(file);
  };

  return (
    <div className="space-y-2">
      <FormLabel className="text-titulos block">Imagen del Producto</FormLabel>
      <div className="flex items-center space-x-4">
        <div className="w-24 h-24 rounded-lg overflow-hidden border border-border-custom flex items-center justify-center bg-fondo">
          {previewUrl ? (
            <Image
              src={previewUrl}
              alt="Preview"
              className="object-cover w-full h-full"
              width={60}
              height={60}
              unoptimized
            />
          ) : (
            <ImageIcon className="w-6 h-6 text-subtitulos" />
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex items-center space-x-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <Button
              type="button"
              variant="outline"
              className="border-border-custom text-subtitulos hover:bg-fondo cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {isEdit ? "Cambiar Imagen" : "Subir Imagen"}
            </Button>
          </div>
          <span className="text-xs text-subtitulos mt-2">
            PNG, JPG — hasta 5MB.
          </span>
        </div>
      </div>
    </div>
  );
}
