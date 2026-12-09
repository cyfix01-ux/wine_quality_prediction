import { parseNumber } from "../features.js";

const fmt = (n) => (Math.abs(n) >= 100 ? n.toFixed(0) : String(Number(n.toPrecision(4))));

// A thin scale from the lowest to the highest value in the training data.
// Shaded band = where the middle half of the wines fall; tick = the median;
// marker = the value you typed.
export default function RangeGauge({ feature, text }) {
  const { min, max, q1, q3, median } = feature;
  const pct = (v) => ((Math.min(Math.max(v, min), max) - min) / (max - min)) * 100;

  const n = parseNumber(text);
  const has = n !== null;
  const outside = has && (n < min || n > max);

  let description = "No value entered yet";
  if (has) {
    if (outside) description = `Outside the range of the training data (${fmt(min)} to ${fmt(max)})`;
    else if (n < q1) description = "Below the typical band";
    else if (n > q3) description = "Above the typical band";
    else description = "Inside the typical band";
  }

  return (
    <div className="gauge" role="img" aria-label={`${feature.label}: ${description}`}>
      <div className="gauge-track">
        <span className="gauge-band" style={{ left: `${pct(q1)}%`, width: `${pct(q3) - pct(q1)}%` }} />
        <span className="gauge-median" style={{ left: `${pct(median)}%` }} />
        {has && (
          <span
            className={`gauge-marker${outside ? " is-outside" : ""}`}
            style={{ left: `${pct(n)}%` }}
          />
        )}
      </div>
      <div className="gauge-ends" aria-hidden="true">
        <span>{fmt(min)}</span>
        <span>{fmt(max)}</span>
      </div>
      {outside && (
        <p className="gauge-note">
          Outside the {fmt(min)}–{fmt(max)} the model was trained on, so the result is less reliable.
        </p>
      )}
    </div>
  );
}
