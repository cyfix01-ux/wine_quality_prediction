// The 11 measurements the model was trained on, grouped by what they describe.
//
// key        -> JSON field name the API expects
// min/max    -> smallest and largest value in the training data (Portuguese red wines)
// q1/q3      -> middle half of the training data ("typical" band shown on the gauge)
// median     -> used by "Fill with typical values"
// hardMin/Max-> values outside these are rejected (same limits as the backend)
// step       -> decimals shown in the placeholder only; any decimal is accepted

export const FEATURE_GROUPS = [
  {
    title: "Acidity and pH",
    note: "How sharp or soft the wine tastes",
    features: [
      { key: "fixed_acidity", label: "Fixed acidity", unit: "g/dm³", min: 4.6, max: 15.9, q1: 7.1, median: 7.9, q3: 9.2, hardMin: 0, hardMax: 30 },
      { key: "volatile_acidity", label: "Volatile acidity", unit: "g/dm³", min: 0.12, max: 1.58, q1: 0.39, median: 0.52, q3: 0.64, hardMin: 0, hardMax: 3 },
      { key: "citric_acid", label: "Citric acid", unit: "g/dm³", min: 0, max: 1, q1: 0.09, median: 0.26, q3: 0.42, hardMin: 0, hardMax: 2 },
      { key: "pH", label: "pH", unit: "", min: 2.74, max: 4.01, q1: 3.21, median: 3.31, q3: 3.4, hardMin: 1, hardMax: 7 },
    ],
  },
  {
    title: "Sugar, salt and density",
    note: "What is dissolved in the wine",
    features: [
      { key: "residual_sugar", label: "Residual sugar", unit: "g/dm³", min: 0.9, max: 15.5, q1: 1.9, median: 2.2, q3: 2.6, hardMin: 0, hardMax: 50 },
      { key: "chlorides", label: "Chlorides", unit: "g/dm³", min: 0.012, max: 0.611, q1: 0.07, median: 0.079, q3: 0.09, hardMin: 0, hardMax: 1.5 },
      { key: "density", label: "Density", unit: "g/cm³", min: 0.99007, max: 1.00369, q1: 0.9956, median: 0.99675, q3: 0.997835, hardMin: 0.9, hardMax: 1.1 },
    ],
  },
  {
    title: "Preservation and strength",
    note: "Sulfur, sulphates and alcohol",
    features: [
      { key: "free_sulfur_dioxide", label: "Free sulfur dioxide", unit: "mg/dm³", min: 1, max: 72, q1: 7, median: 14, q3: 21, hardMin: 0, hardMax: 200 },
      { key: "total_sulfur_dioxide", label: "Total sulfur dioxide", unit: "mg/dm³", min: 6, max: 289, q1: 22, median: 38, q3: 62, hardMin: 0, hardMax: 500 },
      { key: "sulphates", label: "Sulphates", unit: "g/dm³", min: 0.33, max: 2, q1: 0.55, median: 0.62, q3: 0.73, hardMin: 0, hardMax: 5 },
      { key: "alcohol", label: "Alcohol", unit: "% vol", min: 8.4, max: 14.9, q1: 9.5, median: 10.2, q3: 11.1, hardMin: 0, hardMax: 25 },
    ],
  },
];

export const ALL_FEATURES = FEATURE_GROUPS.flatMap((g) => g.features);

export const emptyValues = () =>
  Object.fromEntries(ALL_FEATURES.map((f) => [f.key, ""]));

export const medianValues = () =>
  Object.fromEntries(ALL_FEATURES.map((f) => [f.key, String(f.median)]));

// "7,4" and "7.4" both work.
export function parseNumber(text) {
  const cleaned = String(text).trim().replace(",", ".");
  if (cleaned === "" || !/^-?\d*\.?\d+$|^-?\d+\.$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function validate(feature, text) {
  if (String(text).trim() === "") return "Enter a value";
  const n = parseNumber(text);
  if (n === null) return "Enter a number";
  if (n < feature.hardMin || n > feature.hardMax) {
    return `Must be between ${feature.hardMin} and ${feature.hardMax}`;
  }
  return "";
}
