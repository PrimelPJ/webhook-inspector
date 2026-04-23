import { METHOD_COLORS } from "./Header.jsx";

function timeAgo(ts) {
  const diff = Date.now() - ts;
  if (diff < 5000) return "just now";
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  return new Date(ts).toLocaleTimeString();
}

function MethodBadge({ method }) {
  const color = METHOD_COLORS[method] || "#6b7494";
  return (
    <span style={{
      fontSize: 10,
      fontFamily: "var(--mono)",
      fontWeight: 500,
      color,
      background: color + "1a",
      padding: "2px 6px",
      borderRadius: 4,
      letterSpacing: "0.05em",
    }}>
      {method}
    </span>
  );
}

export default function RequestList({ requests, selected, onSelect }) {
  if (requests.length === 0) {
    return (
      <div style={{
        width: 340,
        flexShrink: 0,
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        color: "var(--muted)",
        fontSize: 13,
        textAlign: "center",
        padding: 32,
      }}>
        <span style={{ fontSize: 28 }}>⬡</span>
        <p>No requests yet.</p>
        <p style={{ fontSize: 12 }}>Send a request to your hook URL to get started.</p>
      </div>
    );
  }

  return (
    <div style={{
      width: 340,
      flexShrink: 0,
      borderRight: "1px solid var(--border)",
      overflowY: "auto",
    }}>
      {requests.map((req) => (
        <button
          key={req.id}
          onClick={() => onSelect(req)}
          style={{
            display: "block",
            width: "100%",
            padding: "12px 16px",
            textAlign: "left",
            background: selected?.id === req.id ? "var(--surface2)" : "transparent",
            borderBottom: "1px solid var(--border)",
            borderLeft: selected?.id === req.id
              ? "2px solid var(--accent)"
              : "2px solid transparent",
            cursor: "pointer",
            transition: "background 0.1s",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <MethodBadge method={req.method} />
            <span style={{
              fontFamily: "var(--mono)",
              fontSize: 12,
              color: "var(--text)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              flex: 1,
            }}>
              {req.path}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--muted)" }}>
            <span>{req.source_ip}</span>
            <span>{timeAgo(req.received_at)}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
