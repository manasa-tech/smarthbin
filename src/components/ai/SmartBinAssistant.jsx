import { useState, useRef, useEffect } from "react";
import { Bot, Send, X, RotateCcw, Sparkles, MessageSquare } from "lucide-react";
import axios from "axios";
import { API_BASE_URL } from "../../utils/constants";

// --- Offline Fallback Logic ---
function getOfflineReply(question) {
  const q = question.toLowerCase();
  if (q.includes("bin") || q.includes("full") || q.includes("overflow")) {
    return "Offline Simulation: Based on historical data, bins in Sector 4 tend to fill up rapidly on Tuesdays. Consider scheduling an early pickup.";
  }
  if (q.includes("route") || q.includes("optimize")) {
    return "Offline Simulation: To optimize Route A, try grouping pickup points 12, 14, and 16 together to reduce travel time by 15%.";
  }
  if (q.includes("waste") || q.includes("segregation")) {
    return "Offline Simulation: Ensure organic waste is placed in the green bin. Improper sorting can trigger contamination alerts at the processing facility.";
  }
  return "I am currently running in offline mode. When connected, I can provide real-time data on bin status and route efficiency. How else can I assist?";
}

// --- Styles (Embedded for portability) ---
const THEME = {
  primary: "#158058", // Emerald-700 (Matches your active menu item)
  primaryDark: "#059669", // Emerald-600 (Brighter for accents)
  surface: "#ffffff",
  bgSoft: "#f3f4f6", // Gray-100
  textMain: "#111827", // Gray-900
  textMuted: "#6b7280", // Gray-500
  badge: "#ef4444", // Red-500 for 'Live'
};

const styles = {
  root: {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: 1000,
    fontFamily: "inherit",
  },
  bubble: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: THEME.primary,
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 4px 12px rgba(21, 128, 88, 0.4)",
    transition: "all 0.3s ease",
    border: "none",
  },
  bubbleHover: {
    transform: "scale(1.05)",
    boxShadow: "0 6px 16px rgba(21, 128, 88, 0.5)",
  },
  window: {
    width: "380px",
    height: "560px",
    maxHeight: "80vh",
    background: THEME.surface,
    borderRadius: "16px",
    boxShadow: "0 12px 32px rgba(0,0,0,0.12)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    marginBottom: "16px",
    border: "1px solid #e5e7eb",
    animation: "slideIn 0.3s ease-out",
  },
  header: {
    padding: "16px",
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "18px",
    fontWeight: 700,
    color: THEME.textMain,
  },
  headerLogo: {
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    background: "#ecfdf5", // Emerald-50
    color: THEME.primary,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  liveBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "10px",
    fontWeight: 600,
    color: THEME.badge,
  },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  actionBtn: {
    background: "transparent",
    border: "none",
    color: THEME.textMuted,
    cursor: "pointer",
    padding: "4px",
    borderRadius: "4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.2s",
  },
  messagesArea: {
    flex: 1,
    padding: "20px",
    overflowY: "auto",
    background: THEME.bgSoft,
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  messageRow: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  messageBubble: {
    maxWidth: "85%",
    padding: "12px 16px",
    borderRadius: "12px",
    fontSize: "14px",
    lineHeight: "1.5",
    whiteSpace: "pre-line", // Allows line breaks in AI response
  },
  userBubble: {
    alignSelf: "flex-end",
    background: THEME.primary,
    color: "#ffffff",
    borderRadius: "12px 12px 4px 12px",
  },
  aiBubble: {
    alignSelf: "flex-start",
    background: "#ffffff",
    color: THEME.textMain,
    borderRadius: "12px 12px 12px 4px",
    border: "1px solid #e5e7eb",
  },
  messageTime: {
    fontSize: "11px",
    color: THEME.textMuted,
    margin: "0 4px",
  },
  inputArea: {
    padding: "16px",
    background: "#ffffff",
    borderTop: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  inputField: {
    flex: 1,
    padding: "10px 16px",
    borderRadius: "9999px", // Pill shape
    border: "1px solid #d1d5db",
    background: "#ffffff",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.2s",
  },
  sendBtn: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: THEME.primary,
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    cursor: "pointer",
    transition: "background 0.2s",
  },
  sendBtnDisabled: {
    background: "#d1d5db",
    cursor: "not-allowed",
  },
};

// --- Helper for Time ---
const getTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function FloatingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I'm your SmartBin AI Assistant. How can I help you manage your waste operations today?",
      time: getTime(),
    },
  ]);

  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Handle sending a message
  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    const userMsg = { sender: "user", text: userText, time: getTime() };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/assistant/chat`,
        { message: userText },
        { timeout: 5000 } // 5s timeout for fallback
      );

      const aiReply =
        response.data.reply ||
        response.data.response ||
        "I received your message but did not understand the format.";

      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: aiReply, time: getTime() },
      ]);
    } catch (error) {
      console.error("API Error:", error);
      // Use offline fallback if API fails
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: getOfflineReply(userText),
          time: getTime(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Enter key
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Handle New Chat
  const handleNewChat = () => {
    setMessages([
      {
        sender: "ai",
        text: "Starting a new conversation. How can I help you?",
        time: getTime(),
      },
    ]);
  };

  return (
    <div style={styles.root}>
      {/* Chat Window (Conditional Render) */}
      {isOpen && (
        <div style={styles.window}>
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.headerTitle}>
              <div style={styles.headerLogo}>
                <Bot size={20} />
              </div>
              <div>
                SmartBin AI Assistant
                <div style={styles.liveBadge}>
                  <span
                    style={{
                      width: "6px",
                      height: "6px",
                      borderRadius: "50%",
                      background: THEME.badge,
                      display: "inline-block",
                    }}
                  />
                  LIVE
                </div>
              </div>
            </div>
            <div style={styles.headerActions}>
              <button
                style={styles.actionBtn}
                onClick={handleNewChat}
                title="New Chat"
              >
                <RotateCcw size={16} />
              </button>
              <button
                style={styles.actionBtn}
                onClick={() => setIsOpen(false)}
                title="Close"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={styles.messagesArea}>
            {messages.map((msg, index) => (
              <div
                key={index}
                style={{
                  ...styles.messageRow,
                  alignItems: msg.sender === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    ...styles.messageBubble,
                    ...(msg.sender === "user"
                      ? styles.userBubble
                      : styles.aiBubble),
                  }}
                >
                  {msg.text}
                </div>
                <span style={styles.messageTime}>{msg.time}</span>
              </div>
            ))}
            {isLoading && (
              <div
                style={{
                  ...styles.messageBubble,
                  ...styles.aiBubble,
                  fontStyle: "italic",
                  color: THEME.textMuted,
                }}
              >
                <Sparkles
                  size={14}
                  style={{ display: "inline", marginRight: "8px" }}
                />
                Thinking...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={styles.inputArea}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about waste segregation..."
              style={styles.inputField}
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              style={{
                ...styles.sendBtn,
                ...(isLoading ? styles.sendBtnDisabled : {}),
              }}
              disabled={isLoading || !input.trim()}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Floating Bubble Launcher */}
      <button
        style={{
          ...styles.bubble,
          ...(isOpen ? styles.bubbleHover : {}),
        }}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={(e) =>
          Object.assign(e.currentTarget.style, styles.bubbleHover)
        }
        onMouseLeave={(e) =>
          Object.assign(e.currentTarget.style, styles.bubble)
        }
      >
        {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
      </button>
    </div>
  );
}