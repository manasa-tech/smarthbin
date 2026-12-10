import { useState, useRef, useEffect } from "react";
import { Bot, Send, X, RotateCcw, Sparkles, MessageSquare } from "lucide-react";
import axios from "axios";
import { API_BASE_URL } from "../../utils/constants";

function getOfflineReply(question) {
  const q = question.toLowerCase();
  if (q.includes("bin") || q.includes("full") || q.includes("overflow")) {
    return "Currently monitoring bins across all zones. Priority pickup is recommended for any bin above 85% capacity.";
  }
  if (q.includes("route") || q.includes("optimize")) {
    return "Tip: Group bins at 75% or higher fill level within the same zone to cut travel time and fuel usage.";
  }
  if (q.includes("waste") || q.includes("segregation")) {
    return "• Wet Waste (Green): Food scraps, peels, garden waste.\n• Dry Waste (Blue): Clean plastic, paper, cardboard, metal, glass.\n• E-Waste / Hazardous (Red): Batteries, cables, bulbs, medical items.";
  }
  return "I can help with waste segregation, bin fill alerts, and collection route tips. What would you like to know?";
}

const THEME = {
  primary: "#158058",
  primaryDark: "#0d261c",
  primarySoft: "#e7f5ee",
  surface: "#ffffff",
  bgSoft: "#f4f7f5",
  border: "#dce7e1",
  textMain: "#102820",
  textMuted: "#5f736a",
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
    width: "58px",
    height: "58px",
    borderRadius: "50%",
    background: THEME.primary,
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 8px 22px rgba(21, 128, 88, 0.35)",
    border: "none",
  },
  window: {
    width: "380px",
    maxWidth: "calc(100vw - 32px)",
    height: "520px",
    maxHeight: "calc(100vh - 110px)",
    background: THEME.surface,
    borderRadius: "18px",
    boxShadow: "0 16px 38px rgba(13, 38, 28, 0.16)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    marginBottom: "14px",
    border: `1px solid ${THEME.border}`,
  },
  header: {
    padding: "14px 16px",
    background: THEME.surface,
    borderBottom: `1px solid ${THEME.border}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "16px",
    fontWeight: 700,
    color: THEME.textMain,
  },
  headerLogo: {
    width: "36px",
    height: "36px",
    borderRadius: "10px",
    background: THEME.primarySoft,
    color: THEME.primary,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  newChatBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 10px",
    borderRadius: "8px",
    border: `1px solid ${THEME.border}`,
    background: THEME.surface,
    color: THEME.textMain,
    fontSize: "12px",
    fontWeight: 600,
    cursor: "pointer",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: THEME.textMuted,
    cursor: "pointer",
    padding: "4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  messagesArea: {
    flex: 1,
    padding: "16px",
    overflowY: "auto",
    background: THEME.bgSoft,
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  msgWrapper: {
    display: "flex",
    alignItems: "flex-start",
    gap: "8px",
  },
  botAvatar: {
    width: "28px",
    height: "28px",
    borderRadius: "8px",
    background: THEME.primarySoft,
    color: THEME.primary,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: "2px",
  },
  messageBubble: {
    maxWidth: "82%",
    padding: "11px 14px",
    borderRadius: "14px",
    fontSize: "13.5px",
    lineHeight: 1.5,
    whiteSpace: "pre-line",
  },
  userBubble: {
    marginLeft: "auto",
    background: THEME.primary,
    color: "#ffffff",
    borderBottomRightRadius: "4px",
  },
  aiBubble: {
    background: THEME.surface,
    color: THEME.textMain,
    border: `1px solid ${THEME.border}`,
    borderBottomLeftRadius: "4px",
  },
  inputArea: {
    padding: "12px 14px",
    background: THEME.surface,
    borderTop: `1px solid ${THEME.border}`,
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  inputField: {
    flex: 1,
    padding: "10px 14px",
    borderRadius: "999px",
    border: `1px solid ${THEME.border}`,
    background: THEME.bgSoft,
    color: THEME.textMain,
    fontSize: "13.5px",
    outline: "none",
  },
  sendBtn: {
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    background: THEME.primary,
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    cursor: "pointer",
    flexShrink: 0,
  },
};

export default function FloatingAssistant() {
  const [isOpen, setIsOpen] = useState(true);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hi! 👋 I'm your SmartBin AI Assistant. I can help with waste segregation, bin fill alerts, and collection route tips. What would you like to know?",
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    const userText = input.trim();
    if (!userText || isLoading) return;

    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/ai/chat`,
        { message: userText },
        { timeout: 120000}
      );
      const aiReply =
        response.data?.reply ||
        response.data?.response ||
        getOfflineReply(userText);

      setMessages((prev) => [...prev, { sender: "ai", text: aiReply }]);
    } catch (error) {
      console.log("Chat error:", error.message, error.response?.data);
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: getOfflineReply(userText) },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([
      {
        sender: "ai",
        text: "Hi! 👋 I'm your SmartBin AI Assistant. How can I help you today?",
      },
    ]);
  };

  return (
    <div style={styles.root}>
      {isOpen && (
        <div style={styles.window}>
          <div style={styles.header}>
            <div style={styles.headerTitle}>
              <div style={styles.headerLogo}>
                <Bot size={20} />
              </div>
              <span>SmartBin AI Assistant</span>
            </div>

            <div style={styles.headerActions}>
              <button
                type="button"
                style={styles.newChatBtn}
                onClick={handleNewChat}
              >
                <RotateCcw size={13} />
                New chat
              </button>
              <button
                type="button"
                style={styles.closeBtn}
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div style={styles.messagesArea}>
            {messages.map((msg, index) => (
              <div key={index} style={styles.msgWrapper}>
                {msg.sender === "ai" && (
                  <div style={styles.botAvatar}>
                    <Bot size={15} />
                  </div>
                )}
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
              </div>
            ))}

            {isLoading && (
              <div style={styles.msgWrapper}>
                <div style={styles.botAvatar}>
                  <Sparkles size={15} />
                </div>
                <div
                  style={{
                    ...styles.messageBubble,
                    ...styles.aiBubble,
                    color: THEME.textMuted,
                  }}
                >
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div style={styles.inputArea}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask about waste segregation..."
              style={styles.inputField}
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={handleSend}
              style={{
                ...styles.sendBtn,
                opacity: isLoading || !input.trim() ? 0.55 : 1,
              }}
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          type="button"
          style={styles.bubble}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle SmartBin AI chat"
        >
          {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
        </button>
      </div>
    </div>
  );
}