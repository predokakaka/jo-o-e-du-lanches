import { MAX_QTY } from "../context/CartContext";
import { IconMinus, IconPlus } from "./Icons";

interface Props {
  value: number;
  onChange: (value: number) => void;
  label: string;
}

export function QuantityStepper({ value, onChange, label }: Props) {
  return (
    <div className="stepper" role="group" aria-label={`Quantidade de ${label}`}>
      <button type="button" onClick={() => onChange(value - 1)} aria-label={`Diminuir quantidade de ${label}`}>
        <IconMinus width={16} height={16} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label={`Aumentar quantidade de ${label}`}>
        <IconPlus width={16} height={16} />
      </button>
    </div>
  );
}
