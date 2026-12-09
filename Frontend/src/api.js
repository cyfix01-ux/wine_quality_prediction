// Backend base URL.
//  - `npm run dev` reads .env.development  -> http://localhost:8000
//  - Vercel production build reads the VITE_API_URL environment variable
const configured = import.meta.env.VITE_API_URL;

export const API_URL = (configured || (import.meta.env.DEV ? "http://localhost:8000" : ""))
  .trim()
  .replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, { kind = "server", fieldErrors = {} } = {}) {
    super(message);
    this.kind = kind; // "config" | "network" | "validation" | "server"
    this.fieldErrors = fieldErrors;
  }
}

async function request(path, options = {}) {
  if (!API_URL) {
    throw new ApiError(
      "The backend address is not set. Add VITE_API_URL in your Vercel project settings and redeploy.",
      { kind: "config" }
    );
  }
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch {
    throw new ApiError(
      `Can't reach the prediction service at ${API_URL}. Check that the backend is running and that CORS allows this site.`,
      { kind: "network" }
    );
  }
  return response;
}

export async function checkHealth() {
  try {
    const res = await request("/health", { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function predict(values) {
  const res = await request("/models/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });

  if (res.status === 422) {
    const body = await res.json().catch(() => ({}));
    const fieldErrors = {};
    for (const item of body.detail || []) {
      const field = item.loc?.[item.loc.length - 1];
      if (field) fieldErrors[field] = item.msg;
    }
    throw new ApiError("The service rejected some of the values. Check the fields marked below.", {
      kind: "validation",
      fieldErrors,
    });
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(
      typeof body.detail === "string" ? body.detail : `The service returned an error (${res.status}).`,
      { kind: "server" }
    );
  }
  return res.json();
}
