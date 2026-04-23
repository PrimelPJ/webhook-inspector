import { useState } from "react";

const METHOD_COLORS = {
  GET: "#3ecf8e",
  POST: "#4f8fff",
  PUT: "#f5a623",
  PATCH: "#b388ff",
  DELETE: "#f0636a",
  HEAD: "#6b7494",
  OPTIONS: "#6b7494",
};

export default function Header({ connected, count, onClear, hookUrl }) {
  const [copied, setCopied] = useState(false);

  function copyUrl() {
    navigator.clipboard.writeText(hookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <header style={{
      display: "flex",
      alignItems: "center",
      gap: 16,
      padding: "0 20px",
      height: 52,
      borderBottom: "1px solid var(--border)",
      background: "var(--surface)",
      flexShrink: 0,
      justifyContent: "space-between",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontWeight: 600, fontSize: 15, letterSpacing: "-0.01em" }}>
          webhook inspector
        </span>
        <span style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          fontSize: 11,
          color: connected ? "var(--green)" : "var(--muted)",
          fontFamily: "var(--mono)",
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: "50%",
            background: connected ? "var(--green)" : "var(--muted)",
            display: "inline-block",
          }} />
          {connected ? "live" : "reconnecting"}
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          onClick={copyUrl}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 12px",
            background: "var(--surface2)",
            border: "1px solid var(--border2)",
            borderRadius: 6,
            fontSize: 12,
            color: "var(--text)",
            fontFamily: "var(--mono)",
            transition: "all 0.15s",
          }}
        >
          {copied ? "✓ copied" : hookUrl}
        </button>

        {count > 0 && (
          <button
            onClick={onClear}
            style={{
              padding: "5px 12px",
              background: "transparent",
              border: "1px solid var(--border2)",
              borderRadius: 6,
              fontSize: 12,
              color: "var(--muted)",
              transition: "all 0.15s",
            }}
          >
            clear {count}
          </button>
        )}
      </div>
    </header>
  );
}

export { METHOD_COLORS };
