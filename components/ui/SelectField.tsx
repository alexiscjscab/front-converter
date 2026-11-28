import { SelectHTMLAttributes } from "react";
import styles from "@/styles/image-tools.module.css";

export type SelectOption = {
  value: string;
  label: string;
};

type SelectFieldProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "onChange" | "value"
> & {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onValueChange: (value: string) => void;
  hint?: string;
};

export function SelectField({
  id,
  label,
  value,
  options,
  onValueChange,
  hint,
  ...props
}: SelectFieldProps) {
  return (
    <label className={styles.field} htmlFor={id}>
      <span>{label}</span>
      <select
        id={id}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        {...props}
      >
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <span className={styles.helperText}>{hint}</span>}
    </label>
  );
}
