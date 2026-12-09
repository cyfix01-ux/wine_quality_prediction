const pct = (p) => `${Math.round(p * 100)}%`;

export default function Result({ result }) {
  const good = result.predicted_quality === 1;
  return (
    <div className={`result ${good ? "is-good" : "is-not-good"}`}>
      <p className="verdict">{result.label}</p>
      <p className="verdict-text">
        {good
          ? `The model expects this wine to score 6 or higher, with ${pct(result.confidence)} confidence.`
          : `The model expects this wine to score 5 or lower, with ${pct(result.confidence)} confidence.`}
      </p>

      <div
        className="split"
        role="img"
        aria-label={`Good ${pct(result.probabilities.good)}, not good ${pct(result.probabilities.not_good)}`}
      >
        <span className="split-good" style={{ flexGrow: result.probabilities.good }} />
        <span className="split-bad" style={{ flexGrow: result.probabilities.not_good }} />
      </div>
      <div className="split-legend">
        <span>
          <i className="swatch swatch-good" aria-hidden="true" /> Good {pct(result.probabilities.good)}
        </span>
        <span>
          <i className="swatch swatch-bad" aria-hidden="true" /> Not good {pct(result.probabilities.not_good)}
        </span>
      </div>
    </div>
  );
}
