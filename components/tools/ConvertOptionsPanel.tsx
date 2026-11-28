import { NumberField } from "@/components/ui/NumberField";
import { SelectField } from "@/components/ui/SelectField";
import type { ImageOutputFormat } from "@/types/image-tools";
import styles from "@/styles/image-tools.module.css";

type ConvertOptionsPanelProps = {
  format: ImageOutputFormat;
  quality: string;
  busy: boolean;
  onFormatChange: (format: ImageOutputFormat) => void;
  onQualityChange: (quality: string) => void;
};

const FORMAT_OPTIONS: { value: ImageOutputFormat; label: string }[] = [
  { value: "png", label: "PNG" },
  { value: "jpeg", label: "JPEG" },
  { value: "webp", label: "WebP" },
  { value: "tiff", label: "TIFF" },
  { value: "gif", label: "GIF" },
  { value: "avif", label: "AVIF" },
];

export function ConvertOptionsPanel({
  format,
  quality,
  busy,
  onFormatChange,
  onQualityChange,
}: ConvertOptionsPanelProps) {
  return (
    <div className={styles.options}>
      <SelectField
        id="image-format"
        label="Formato de salida"
        value={format}
        options={FORMAT_OPTIONS}
        onValueChange={(value) => onFormatChange(value as ImageOutputFormat)}
        disabled={busy}
      />
      <NumberField
        id="image-quality"
        label="Calidad"
        unit="1–100"
        min={1}
        max={100}
        step={1}
        value={quality}
        onValueChange={onQualityChange}
        disabled={busy}
      />
      <p className={styles.helperText}>Las dimensiones originales de la imagen se conservan.</p>
    </div>
  );
}
