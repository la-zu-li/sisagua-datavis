import { useId } from "react";

type Props<T extends string> = {
  label?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
};

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: Props<T>) {
  const id = useId();
  return (
    <div>
      {label && <label htmlFor={id}>{label}:</label>}
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default Select;
