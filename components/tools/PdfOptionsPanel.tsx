import { NumberField } from "@/components/ui/NumberField";
import { SelectField } from "@/components/ui/SelectField";
import { useLanguage } from "@/i18n/LanguageProvider";
import type { PdfOptions, PdfOrientation, PdfPageSize, PdfQuality } from "@/types/image-tools";
import styles from "@/styles/image-tools.module.css";

type PdfOptionsPanelProps = {
  options: Required<Omit<PdfOptions, "rotations">>;
  busy: boolean;
  onChange: (key: keyof Required<Omit<PdfOptions, "rotations">>, value: string | number) => void;
};

export function PdfOptionsPanel({ options, busy, onChange }: PdfOptionsPanelProps) {
  const { t } = useLanguage();
  return (
    <div className={styles.options}>
      <SelectField
        id="pdf-page-size"
        label={t("pageSize")}
        value={options.pageSize}
        options={[
          { value: "A4", label: t("pageA4") },
          { value: "letter", label: t("pageLetter") },
          { value: "fit", label: t("pageFit") },
        ]}
        onValueChange={(value) => onChange("pageSize", value as PdfPageSize)}
        disabled={busy}
      />
      <SelectField
        id="pdf-orientation"
        label={t("orientation")}
        value={options.orientation}
        options={[
          { value: "auto", label: t("automatic") },
          { value: "portrait", label: t("portrait") },
          { value: "landscape", label: t("landscape") },
        ]}
        onValueChange={(value) => onChange("orientation", value as PdfOrientation)}
        disabled={busy}
      />
      <SelectField
        id="pdf-quality"
        label={t("pdfQuality")}
        value={options.quality}
        options={[
          { value: "high", label: t("high") },
          { value: "balanced", label: t("balanced") },
          { value: "small", label: t("small") },
        ]}
        onValueChange={(value) => onChange("quality", value as PdfQuality)}
        disabled={busy}
      />
      <NumberField
        id="pdf-margin"
        label={t("margin")}
        unit={t("millimeters")}
        min={0}
        max={100}
        step={1}
        value={options.marginMm}
        onValueChange={(value) => onChange("marginMm", Number(value))}
        disabled={busy}
      />
      <p className={styles.helperText}>{t("rotationOrderHelp")}</p>
    </div>
  );
}
