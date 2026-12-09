import { useCallback, useEffect, useState } from "react";
import { API_URL, checkHealth } from "../api.js";

export default function ServiceStatus() {
  const [state, setState] = useState("checking"); // checking | online | offline

  const check = useCallback(async () => {
    setState("checking");
    setState((await checkHealth()) ? "online" : "offline");
  }, []);

  useEffect(() => {
    check();
  }, [check]);

  const text = {
    checking: "Contacting service…",
    online: "Service online",
    offline: "Service unreachable",
  }[state];

  return (
    <div className="status" title={API_URL || "No API URL configured"}>
      <span className={`dot dot-${state}`} aria-hidden="true" />
      <span role="status">{text}</span>
      {state === "offline" && (
        <button type="button" className="link-button" onClick={check}>
          Retry
        </button>
      )}
    </div>
  );
}
