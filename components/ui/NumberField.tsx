import { InputHTMLAttributes } from "react";
import styles from "@/styles/image-tools.module.css";

type NumberFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "onChange" | "type" | "value"
> & {
  id: string;
  label: string;
  value: number | string;
  onValueChange: (value: string) => void;
  unit?: string;
};

export function NumberField({
  id,
  label,
  value,
  onValueChange,
  unit,
  ...props
}: NumberFieldProps) {
  return (
    <label className={styles.field} htmlFor={id}>
      <span>
        {label} {unit && <span className={styles.fieldUnit}>({unit})</span>}
      </span>
      <input
        id={id}
        type="number"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        {...props}
      />
    </label>
  );
}
