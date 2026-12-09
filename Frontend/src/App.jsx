import { useMemo, useRef, useState } from "react";
import { ApiError, predict } from "./api.js";
import {
  ALL_FEATURES,
  FEATURE_GROUPS,
  emptyValues,
  medianValues,
  parseNumber,
  validate,
} from "./features.js";
import FeatureRow from "./components/FeatureRow.jsx";
import Result from "./components/Result.jsx";
import ServiceStatus from "./components/ServiceStatus.jsx";

export default function App() {
  const [values, setValues] = useState(emptyValues);
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const inputRefs = useRef({});

  const errors = useMemo(() => {
    const out = {};
    for (const f of ALL_FEATURES) {
      const msg = validate(f, values[f.key]);
      if (msg) out[f.key] = msg;
    }
    return out;
  }, [values]);

  const filled = ALL_FEATURES.filter((f) => String(values[f.key]).trim() !== "").length;

  const visibleError = (key) =>
    (touched[key] || submitted) && errors[key] ? errors[key] : serverErrors[key] || "";

  function handleChange(key, text) {
    setValues((v) => ({ ...v, [key]: text }));
    setServerErrors((s) => (s[key] ? { ...s, [key]: undefined } : s));
    setResult(null);
    setError("");
  }

  function handleBlur(key) {
    setTouched((t) => ({ ...t, [key]: true }));
  }

  function resetStatus() {
    setTouched({});
    setServerErrors({});
    setSubmitted(false);
    setResult(null);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(true);
    setError("");

    const firstBad = ALL_FEATURES.find((f) => errors[f.key]);
    if (firstBad) {
      setResult(null);
      inputRefs.current[firstBad.key]?.focus();
      return;
    }

    const payload = Object.fromEntries(ALL_FEATURES.map((f) => [f.key, parseNumber(values[f.key])]));
    setLoading(true);
    setResult(null);
    try {
      setResult(await predict(payload));
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.kind === "validation") setServerErrors(err.fieldErrors);
      } else {
        setError("Something went wrong. Try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <header className="masthead">
        <div>
          <h1>Wine quality predictor</h1>
          <p className="lede">
            Enter the lab measurements for a red wine. The model tells you whether it would score 6 or higher out of
            10.
          </p>
        </div>
        <ServiceStatus />
      </header>

      <form className="layout" onSubmit={handleSubmit} noValidate>
        <section className="sheet" aria-label="Lab measurements">
          <p className="legend">
            Each scale runs from the lowest to the highest value in the 1,599 wines the model learned from. The shaded
            band is where half of them fall, and the tick is the median.
          </p>

          {FEATURE_GROUPS.map((group) => (
            <fieldset key={group.title} className="group">
              <legend>
                {group.title}
                <span className="group-note">{group.note}</span>
              </legend>
              {group.features.map((f) => (
                <FeatureRow
                  key={f.key}
                  feature={f}
                  value={values[f.key]}
                  error={visibleError(f.key)}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  inputRef={(el) => (inputRefs.current[f.key] = el)}
                />
              ))}
            </fieldset>
          ))}
        </section>

        <aside className="verdict-panel">
          <div className="panel-inner">
            <h2>Prediction</h2>
            <p className="progress">
              {filled} of {ALL_FEATURES.length} measurements entered
            </p>

            <button type="submit" className="primary" disabled={loading}>
              {loading ? "Predicting…" : "Predict quality"}
            </button>
            <div className="secondary-actions">
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  setValues(medianValues());
                  resetStatus();
                }}
              >
                Fill with typical values
              </button>
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  setValues(emptyValues());
                  resetStatus();
                }}
              >
                Clear all
              </button>
            </div>

            <div className="output" aria-live="polite">
              {error && (
                <p className="banner" role="alert">
                  {error}
                </p>
              )}
              {submitted && !error && !result && !loading && Object.keys(errors).length > 0 && (
                <p className="banner" role="alert">
                  {Object.keys(errors).length === 1
                    ? "One measurement needs fixing before the model can run."
                    : `${Object.keys(errors).length} measurements need filling in or fixing before the model can run.`}
                </p>
              )}
              {result && <Result result={result} />}
              {!result && !error && !submitted && (
                <p className="hint">Good means a tasting score of 6 or higher. Not good means 5 or lower.</p>
              )}
            </div>

            <p className="fineprint">
              Random Forest model trained on 1,599 red wines; about 76% accurate on wines it had not seen. Treat the
              result as a guide, not a grade.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
