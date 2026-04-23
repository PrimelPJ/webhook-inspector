import { useState, useEffect, useCallback, useRef } from "react";
import RequestList from "./components/RequestList.jsx";
import RequestDetail from "./components/RequestDetail.jsx";
import Header from "./components/Header.jsx";

const WS_URL = `ws://localhost:4000`;
const API = "/api";

export default function App() {
  const [requests, setRequests] = useState([]);
  const [selected, setSelected] = useState(null);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);
  const reconnectTimer = useRef(null);

  const connect = useCallback(() => {
    const socket = new WebSocket(WS_URL);
    wsRef.current = socket;

    socket.onopen = () => setConnected(true);

    socket.onmessage = (e) => {
      const { event, data } = JSON.parse(e.data);
      if (event === "request") {
        setRequests((prev) => [data, ...prev].slice(0, 200));
      } else if (event === "clear") {
        setRequests([]);
        setSelected(null);
      }
    };

    socket.onclose = () => {
      setConnected(false);
      reconnectTimer.current = setTimeout(connect, 2000);
    };

    socket.onerror = () => socket.close();
  }, []);

  useEffect(() => {
    fetch(`${API}/requests`)
      .then((r) => r.json())
      .then(setRequests)
      .catch(() => {});

    connect();

    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  async function clearAll() {
    await fetch(`${API}/requests`, { method: "DELETE" });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Header
        connected={connected}
        count={requests.length}
        onClear={clearAll}
        hookUrl="http://localhost:4000/hook"
      />
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <RequestList
          requests={requests}
          selected={selected}
          onSelect={setSelected}
        />
        <RequestDetail request={selected} onClose={() => setSelected(null)} />
      </div>
    </div>
  );
}
