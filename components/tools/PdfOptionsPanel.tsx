import { NumberField } from "@/components/ui/NumberField";
import { SelectField } from "@/components/ui/SelectField";
import type { PdfOptions, PdfOrientation, PdfPageSize, PdfQuality } from "@/types/image-tools";
import styles from "@/styles/image-tools.module.css";

type PdfOptionsPanelProps = {
  options: Required<Omit<PdfOptions, "rotations">>;
  busy: boolean;
  onChange: (key: keyof Required<Omit<PdfOptions, "rotations">>, value: string | number) => void;
};

export function PdfOptionsPanel({ options, busy, onChange }: PdfOptionsPanelProps) {
  return (
    <div className={styles.options}>
      <SelectField
        id="pdf-page-size"
        label="Tamaño de página"
        value={options.pageSize}
        options={[
          { value: "A4", label: "A4" },
          { value: "letter", label: "Carta (Letter)" },
          { value: "fit", label: "Ajustar a la imagen" },
        ]}
        onValueChange={(value) => onChange("pageSize", value as PdfPageSize)}
        disabled={busy}
      />
      <SelectField
        id="pdf-orientation"
        label="Orientación"
        value={options.orientation}
        options={[
          { value: "auto", label: "Automática" },
          { value: "portrait", label: "Vertical" },
          { value: "landscape", label: "Horizontal" },
        ]}
        onValueChange={(value) => onChange("orientation", value as PdfOrientation)}
        disabled={busy}
      />
      <SelectField
        id="pdf-quality"
        label="Calidad del PDF"
        value={options.quality}
        options={[
          { value: "high", label: "Alta" },
          { value: "balanced", label: "Equilibrada" },
          { value: "small", label: "Archivo más pequeño" },
        ]}
        onValueChange={(value) => onChange("quality", value as PdfQuality)}
        disabled={busy}
      />
      <NumberField
        id="pdf-margin"
        label="Margen"
        unit="mm"
        min={0}
        max={100}
        step={1}
        value={options.marginMm}
        onValueChange={(value) => onChange("marginMm", Number(value))}
        disabled={busy}
      />
      <p className={styles.helperText}>El giro y el orden se configuran por imagen en la lista.</p>
    </div>
  );
}
