import { useState } from "react";

function JsonTree({ data, depth = 0 }) {
  const [collapsed, setCollapsed] = useState(depth > 1);

  if (data === null) return <span style={{ color: "#f0636a" }}>null</span>;
  if (typeof data === "boolean") return <span style={{ color: "#f5a623" }}>{String(data)}</span>;
  if (typeof data === "number") return <span style={{ color: "#3ecf8e" }}>{data}</span>;
  if (typeof data === "string") return <span style={{ color: "#f0d58c" }}>"{data}"</span>;

  if (Array.isArray(data)) {
    if (collapsed) {
      return (
        <span>
          <button onClick={() => setCollapsed(false)} style={{ color: "var(--muted)", fontSize: 11, cursor: "pointer", border: "1px solid var(--border2)", borderRadius: 3, padding: "0 4px", background: "var(--surface2)" }}>
            [{data.length}]
          </button>
        </span>
      );
    }
    return (
      <span>
        <button onClick={() => setCollapsed(true)} style={{ color: "var(--muted)", fontSize: 11, cursor: "pointer", border: "none", background: "none" }}>▾</button>
        {" ["}
        <div style={{ paddingLeft: 16 }}>
          {data.map((item, i) => (
            <div key={i}>
              <JsonTree data={item} depth={depth + 1} />
              {i < data.length - 1 && <span style={{ color: "var(--muted)" }}>,</span>}
            </div>
          ))}
        </div>
        {"]"}
      </span>
    );
  }

  if (typeof data === "object") {
    const keys = Object.keys(data);
    if (collapsed) {
      return (
        <span>
          <button onClick={() => setCollapsed(false)} style={{ color: "var(--muted)", fontSize: 11, cursor: "pointer", border: "1px solid var(--border2)", borderRadius: 3, padding: "0 4px", background: "var(--surface2)" }}>
            {"{"}…{"}"} {keys.length} keys
          </button>
        </span>
      );
    }
    return (
      <span>
        <button onClick={() => setCollapsed(true)} style={{ color: "var(--muted)", fontSize: 11, cursor: "pointer", border: "none", background: "none" }}>▾</button>
        {" {"}
        <div style={{ paddingLeft: 16 }}>
          {keys.map((k, i) => (
            <div key={k}>
              <span style={{ color: "#b388ff" }}>"{k}"</span>
              <span style={{ color: "var(--muted)" }}>: </span>
              <JsonTree data={data[k]} depth={depth + 1} />
              {i < keys.length - 1 && <span style={{ color: "var(--muted)" }}>,</span>}
            </div>
          ))}
        </div>
        {"}"}
      </span>
    );
  }

  return <span>{String(data)}</span>;
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <p style={{ fontSize: 11, fontWeight: 500, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{title}</p>
      {children}
    </div>
  );
}

export default function RequestDetail({ request, onClose }) {
  const [activeTab, setActiveTab] = useState("body");

  if (!request) {
    return (
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)", fontSize: 13 }}>
        Select a request to inspect
      </div>
    );
  }

  const tabs = ["body", "headers", "query"];

  return (
    <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "12px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
        <div>
          <span style={{ fontFamily: "var(--mono)", fontSize: 13, color: "var(--text)" }}>
            {request.method} {request.path}
          </span>
          <span style={{ fontSize: 11, color: "var(--muted)", marginLeft: 12 }}>
            {new Date(request.received_at).toLocaleString()}
          </span>
        </div>
        <button onClick={onClose} style={{ color: "var(--muted)", fontSize: 18, lineHeight: 1 }}>×</button>
      </div>

      <div style={{ display: "flex", gap: 0, padding: "0 20px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "8px 16px",
              fontSize: 12,
              color: activeTab === tab ? "var(--accent)" : "var(--muted)",
              borderBottom: activeTab === tab ? "2px solid var(--accent)" : "2px solid transparent",
              transition: "all 0.1s",
            }}
          >
            {tab}
            {tab === "headers" && (
              <span style={{ marginLeft: 5, fontSize: 10, color: "var(--muted)" }}>
                {Object.keys(request.headers).length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px", fontFamily: "var(--mono)", fontSize: 12, lineHeight: 1.7 }}>
        {activeTab === "body" && (
          request.body
            ? <JsonTree data={request.body} depth={0} />
            : <span style={{ color: "var(--muted)" }}>No body</span>
        )}

        {activeTab === "headers" && (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <tbody>
              {Object.entries(request.headers).map(([k, v]) => (
                <tr key={k} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "6px 0", color: "#b388ff", width: "40%", verticalAlign: "top" }}>{k}</td>
                  <td style={{ padding: "6px 0 6px 12px", color: "var(--text)", wordBreak: "break-all" }}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {activeTab === "query" && (
          Object.keys(request.query).length > 0
            ? <JsonTree data={request.query} depth={0} />
            : <span style={{ color: "var(--muted)" }}>No query params</span>
        )}
      </div>

      <div style={{ padding: "12px 20px", borderTop: "1px solid var(--border)", flexShrink: 0 }}>
        <span style={{ fontSize: 11, color: "var(--muted)", fontFamily: "var(--mono)" }}>
          id: {request.id}
        </span>
      </div>
    </div>
  );
}
