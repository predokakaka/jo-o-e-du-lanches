import { useEstablishment } from "../context/EstablishmentContext";

export function OpeningHours() {
  const { info } = useEstablishment();
  if (!info.openingHours?.length) return <p className="muted">Horários de funcionamento a divulgar.</p>;
  return (
    <dl className="hours">
      {info.openingHours.map((h) => (
        <div key={h.days}>
          <dt>{h.days}</dt>
          <dd>{h.hours}</dd>
        </div>
      ))}
    </dl>
  );
}
