import { useState } from "react";
import { IconBurger } from "./Icons";

interface Props {
  src?: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  /** Texto exibido enquanto a foto não foi cadastrada. */
  placeholderLabel?: string;
}

export function FoodImage({ src, alt, className = "", priority, placeholderLabel = "Foto em breve" }: Props) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`photo photo--empty ${className}`} role="img" aria-label={`${alt}. ${placeholderLabel}.`}>
        <IconBurger width={44} height={44} />
        <span>{placeholderLabel}</span>
      </div>
    );
  }
  return (
    <img
      className={`photo ${className}`}
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
