import { useEffect, useRef, useState } from "react";
import { useLlamaStream } from "./hooks/useLlamaStream";

const LlamaStream = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>(
    [],
  );
  const { text, isStreaming, streamCompletion, abort, reset } =
    useLlamaStream("http://localhost:8888");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, text]);

  const handleSubmit = () => {
    if (!input.trim() || isStreaming) return;

    const userMessage = input;
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setInput("");

    streamCompletion(userMessage, { n_predict: 512, temperature: 0.7 });
  };

  const handleStop = () => {
    abort();
    if (text) {
      setMessages((prev) => [...prev, { role: "assistant", content: text }]);
      reset();
    }
  };

  useEffect(() => {
    if (text && !isStreaming) {
      setMessages((prev) => [...prev, { role: "assistant", content: text }]);
      reset();
    }
  }, [isStreaming]);

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        background: "#f5f5f5",
      }}
    >
      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px",
          maxWidth: "800px",
          width: "100%",
          margin: "0 auto",
        }}
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                background: msg.role === "user" ? "#007bff" : "white",
                color: msg.role === "user" ? "white" : "#333",
                padding: "12px 18px",
                borderRadius: "18px",
                maxWidth: "70%",
                boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
                whiteSpace: "pre-wrap",
                wordWrap: "break-word",
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isStreaming && text && (
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: "16px" }}>
            <div
              style={{
                background: "white",
                color: "#333",
                padding: "12px 18px",
                borderRadius: "18px",
                maxWidth: "70%",
                boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
                whiteSpace: "pre-wrap",
                wordWrap: "break-word",
              }}
            >
              {text}
              <span
                style={{
                  display: "inline-block",
                  width: "8px",
                  height: "16px",
                  background: "#007bff",
                  marginLeft: "4px",
                  animation: "blink 1s infinite",
                }}
              />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div
        style={{
          padding: "20px",
          //   background: "white",
          //   borderTop: "1px solid #ddd",
          maxWidth: "800px",
          width: "100%",
          margin: "0 auto",
        }}
      >
        <div style={{ display: "flex", gap: "12px" }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="Reply..."
            disabled={isStreaming}
            style={{
              flex: 1,
              padding: "12px 18px",
              border: "1px solid #ddd",
              borderRadius: "24px",
              fontSize: "15px",
              outline: "none",
            }}
          />
          {isStreaming ? (
            <button
              type="button"
              onClick={handleStop}
              style={{
                padding: "12px 24px",
                background: "#dc3545",
                color: "white",
                border: "none",
                borderRadius: "24px",
                cursor: "pointer",
                fontSize: "15px",
                fontWeight: 500,
              }}
            >
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!input.trim()}
              style={{
                padding: "12px 24px",
                background: input.trim() ? "#007bff" : "#ccc",
                color: "white",
                border: "none",
                borderRadius: "24px",
                cursor: input.trim() ? "pointer" : "not-allowed",
                fontSize: "15px",
                fontWeight: 500,
              }}
            >
              Ask
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default LlamaStream;
