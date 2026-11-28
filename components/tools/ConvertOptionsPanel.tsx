import { NumberField } from "@/components/ui/NumberField";
import { SelectField } from "@/components/ui/SelectField";
import { useLanguage } from "@/i18n/LanguageProvider";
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
  const { t } = useLanguage();
  return (
    <div className={styles.options}>
      <SelectField
        id="image-format"
        label={t("outputFormat")}
        value={format}
        options={FORMAT_OPTIONS}
        onValueChange={(value) => onFormatChange(value as ImageOutputFormat)}
        disabled={busy}
      />
      <NumberField
        id="image-quality"
        label={t("quality")}
        unit={t("qualityRange")}
        min={1}
        max={100}
        step={1}
        value={quality}
        onValueChange={onQualityChange}
        disabled={busy}
      />
      <p className={styles.helperText}>{t("dimensionsKept")}</p>
    </div>
  );
}
