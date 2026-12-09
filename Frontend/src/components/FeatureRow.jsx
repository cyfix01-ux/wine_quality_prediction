import RangeGauge from "./RangeGauge.jsx";

export default function FeatureRow({ feature, value, error, onChange, onBlur, inputRef }) {
  const id = `f-${feature.key}`;
  const errId = `${id}-err`;
  return (
    <div className="row">
      <div className="row-head">
        <label htmlFor={id}>
          {feature.label}
          {feature.unit && <span className="unit">{feature.unit}</span>}
        </label>
        <input
          id={id}
          ref={inputRef}
          name={feature.key}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder={String(feature.median)}
          value={value}
          onChange={(e) => onChange(feature.key, e.target.value)}
          onBlur={() => onBlur(feature.key)}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? errId : undefined}
        />
      </div>
      <RangeGauge feature={feature} text={value} />
      {error && (
        <p className="field-error" id={errId}>
          {error}
        </p>
      )}
    </div>
  );
}
