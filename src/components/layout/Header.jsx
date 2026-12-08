import { useState, useRef, useEffect } from "react";
import {
  Menu,
  Bell,
  Search,
  X,
  CheckCheck,
  Trash2,
  ChevronDown,
  AlertTriangle,
  Route,
  Sparkles,
  Settings,
  LogOut,
} from "lucide-react";

const DEFAULT_NOTIFICATIONS = [
  {
    id: 1,
    title: "Bin #SB-104 Overflow Alert",
    detail: "Fill level reached 92% near Tech Park Zone B.",
    time: "3m ago",
    unread: true,
    type: "alert",
  },
  {
    id: 2,
    title: "Route 2 Optimized",
    detail: "9 bins grouped · 12.4 km · Est. 45 mins.",
    time: "18m ago",
    unread: true,
    type: "route",
  },
  {
    id: 3,
    title: "AI Classifier Synced",
    detail: "Wet, dry & e-waste accuracy at 96.4%.",
    time: "1h ago",
    unread: false,
    type: "ai",
  },
];

const DEFAULT_SEARCH_ITEMS = [
  { id: "bin-104", label: "Bin #SB-104 · Tech Park Zone B", tag: "92% Full" },
  { id: "route-2", label: "Route 2 · Downtown Loop", tag: "9 Bins" },
  { id: "overflow", label: "Overflow Prediction", tag: "Analytics" },
  { id: "classifier", label: "AI Waste Classifier", tag: "AI Tool" },
];

const THEME = {
  primary: "#158058",       // Matches active sidebar pill & Refresh button
  primaryDark: "#0d261c",   // Matches sidebar background
  primarySoft: "#e7f5ee",   // Matches card icon tint
  border: "#dce7e1",
  surface: "#ffffff",
  inputBg: "#f2f6f4",
  textMain: "#102820",
  textMuted: "#5f736a",
};

const styles = {
  bar: {
    position: "sticky",
    top: 0,
    zIndex: 40,
    height: "66px",
    width: "100%",
    boxSizing: "border-box",
    padding: "0 28px",
    background: THEME.surface,
    borderBottom: `1px solid ${THEME.border}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
    fontFamily: "inherit",
  },
  leftGroup: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flex: 1,
    maxWidth: "460px",
  },
  menuBtn: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    border: `1px solid ${THEME.border}`,
    background: THEME.inputBg,
    color: THEME.primaryDark,
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  },
  searchWrap: {
    position: "relative",
    flex: 1,
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    height: "40px",
    padding: "0 14px",
    borderRadius: "999px",
    background: THEME.inputBg,
    border: `1px solid ${THEME.border}`,
    color: THEME.textMuted,
    transition: "border-color 0.15s ease, box-shadow 0.15s ease",
  },
  searchBoxFocused: {
    background: THEME.surface,
    borderColor: THEME.primary,
    boxShadow: "0 0 0 3px rgba(21, 128, 88, 0.12)",
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: "13.5px",
    color: THEME.textMain,
  },
  kbd: {
    fontSize: "11px",
    fontWeight: 600,
    color: THEME.textMuted,
    background: THEME.surface,
    padding: "2px 7px",
    borderRadius: "6px",
    border: `1px solid ${THEME.border}`,
    flexShrink: 0,
  },
  clearBtn: {
    border: "none",
    background: "transparent",
    color: THEME.textMuted,
    cursor: "pointer",
    padding: "2px",
    display: "inline-flex",
    alignItems: "center",
  },
  rightGroup: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    flexShrink: 0,
  },
  livePill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    padding: "6px 12px",
    borderRadius: "999px",
    background: THEME.primarySoft,
    border: "1px solid #c6e6d5",
    color: THEME.primary,
    fontSize: "12px",
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  liveDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: THEME.primary,
    display: "inline-block",
  },
  bellBtn: {
    position: "relative",
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    border: `1px solid ${THEME.border}`,
    background: THEME.surface,
    color: THEME.textMain,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "background 0.15s ease",
  },
  badge: {
    position: "absolute",
    top: "-5px",
    right: "-5px",
    minWidth: "18px",
    height: "18px",
    padding: "0 5px",
    borderRadius: "999px",
    background: "#dc2626",
    color: "#ffffff",
    fontSize: "10.5px",
    fontWeight: 700,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    boxSizing: "border-box",
  },
  profileBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    padding: "4px 12px 4px 5px",
    borderRadius: "999px",
    border: `1px solid ${THEME.border}`,
    background: THEME.inputBg,
    cursor: "pointer",
    textAlign: "left",
    transition: "background 0.15s ease",
  },
  avatar: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    background: `linear-gradient(135deg, ${THEME.primary}, ${THEME.primaryDark})`,
    color: "#ffffff",
    fontSize: "12.5px",
    fontWeight: 700,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  profileTextWrap: {
    display: "flex",
    flexDirection: "column",
    lineHeight: 1.25,
  },
  profileName: {
    fontSize: "13px",
    fontWeight: 700,
    color: THEME.textMain,
    whiteSpace: "nowrap",
  },
  profileRole: {
    fontSize: "11px",
    color: THEME.textMuted,
    whiteSpace: "nowrap",
  },
  dropdown: {
    position: "absolute",
    top: "calc(100% + 8px)",
    background: THEME.surface,
    border: `1px solid ${THEME.border}`,
    borderRadius: "14px",
    boxShadow: "0 12px 28px rgba(13, 38, 28, 0.12)",
    zIndex: 50,
    overflow: "hidden",
  },
  searchDropdown: {
    left: 0,
    right: 0,
    padding: "6px",
    maxHeight: "260px",
    overflowY: "auto",
  },
  searchItem: {
    width: "100%",
    border: "none",
    background: "transparent",
    padding: "9px 12px",
    borderRadius: "9px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "13px",
    color: THEME.textMain,
    fontWeight: 500,
  },
  tag: {
    fontSize: "11px",
    fontWeight: 600,
    padding: "2px 8px",
    borderRadius: "999px",
    background: THEME.primarySoft,
    color: THEME.primary,
    whiteSpace: "nowrap",
  },
  notifPanel: {
    right: 0,
    width: "340px",
    maxWidth: "92vw",
  },
  notifHeader: {
    padding: "12px 14px",
    background: THEME.inputBg,
    borderBottom: `1px solid ${THEME.border}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  profileMenu: {
    right: 0,
    width: "195px",
    padding: "6px",
  },
  menuItem: {
    width: "100%",
    border: "none",
    background: "transparent",
    padding: "9px 10px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "12.5px",
    color: THEME.textMain,
    cursor: "pointer",
    textAlign: "left",
  },
};

export default function Header({
  onMenuClick,
  searchQuery = "",
  onSearchChange,
  searchItems = DEFAULT_SEARCH_ITEMS,
  onSelectSearchItem,
  adminName = "SmartBin Admin",
  adminRole = "Administrator",
  activeBinsCount = 28,
}) {
  const [query, setQuery] = useState(searchQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth <= 900 : false
  );

  const searchInputRef = useRef(null);
  const searchAreaRef = useRef(null);
  const notifAreaRef = useRef(null);
  const profileAreaRef = useRef(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 900);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    setQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setShowResults(true);
      }
      if (e.key === "Escape") {
        setShowResults(false);
        setShowNotifications(false);
        setShowProfileMenu(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchAreaRef.current && !searchAreaRef.current.contains(e.target)) {
        setShowResults(false);
      }
      if (notifAreaRef.current && !notifAreaRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (profileAreaRef.current && !profileAreaRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleSearchInput = (e) => {
    const nextValue = e.target.value;
    setQuery(nextValue);
    setShowResults(true);
    onSearchChange?.(nextValue);
  };

  const handleClearSearch = () => {
    setQuery("");
    setShowResults(false);
    onSearchChange?.("");
  };

  const filteredResults = searchItems.filter((item) =>
    `${item.label ?? ""} ${item.tag ?? ""}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const toggleNotificationRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n))
    );
  };

  const renderNotifIcon = (type) => {
    if (type === "alert") {
      return <AlertTriangle size={16} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />;
    }
    if (type === "route") {
      return <Route size={16} color={THEME.primary} style={{ flexShrink: 0, marginTop: 2 }} />;
    }
    return <Sparkles size={16} color="#0284c7" style={{ flexShrink: 0, marginTop: 2 }} />;
  };

  return (
    <header style={styles.bar}>
      <div style={styles.leftGroup}>
        {isMobile && (
          <button
            type="button"
            style={{ ...styles.menuBtn, display: "inline-flex" }}
            onClick={onMenuClick}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
        )}

        <div ref={searchAreaRef} style={styles.searchWrap}>
          <div
            style={{
              ...styles.searchBox,
              ...(searchFocused ? styles.searchBoxFocused : {}),
            }}
          >
            <Search size={16} style={{ flexShrink: 0 }} />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onFocus={() => {
                setSearchFocused(true);
                setShowResults(true);
              }}
              onBlur={() => setSearchFocused(false)}
              onChange={handleSearchInput}
              placeholder="Search SmartBin, bins, routes..."
              style={styles.searchInput}
            />
            {query ? (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                style={styles.clearBtn}
              >
                <X size={14} />
              </button>
            ) : (
              <kbd style={styles.kbd}>Ctrl+K</kbd>
            )}
          </div>

          {showResults && (
            <div style={{ ...styles.dropdown, ...styles.searchDropdown }}>
              {filteredResults.length > 0 ? (
                filteredResults.map((item, idx) => (
                  <button
                    key={item.id ?? idx}
                    type="button"
                    onClick={() => {
                      onSelectSearchItem?.(item);
                      setShowResults(false);
                    }}
                    style={styles.searchItem}
                  >
                    <span>{item.label}</span>
                    {item.tag && <span style={styles.tag}>{item.tag}</span>}
                  </button>
                ))
              ) : (
                <div style={{ padding: "12px", fontSize: "12px", color: THEME.textMuted, textAlign: "center" }}>
                  No matches for &ldquo;{query}&rdquo;
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div style={styles.rightGroup}>
        {!isMobile && (
          <div style={styles.livePill}>
            <span style={styles.liveDot} />
            <span>{activeBinsCount} Bins Live</span>
          </div>
        )}

        <div ref={notifAreaRef} style={{ position: "relative" }}>
          <button
            type="button"
            style={{
              ...styles.bellBtn,
              background: showNotifications ? THEME.primarySoft : THEME.surface,
            }}
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            aria-label="Notifications"
            aria-expanded={showNotifications}
          >
            <Bell size={18} />
            {unreadCount > 0 && <span style={styles.badge}>{unreadCount}</span>}
          </button>

          {showNotifications && (
            <div style={{ ...styles.dropdown, ...styles.notifPanel }}>
              <div style={styles.notifHeader}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <strong style={{ fontSize: "13px", color: THEME.textMain }}>Notifications</strong>
                  {unreadCount > 0 && <span style={styles.tag}>{unreadCount} new</span>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: THEME.primary,
                        fontSize: "11.5px",
                        fontWeight: 600,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <CheckCheck size={13} />
                      Mark read
                    </button>
                  )}
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setNotifications([])}
                      aria-label="Clear notifications"
                      style={{
                        border: "none",
                        background: "transparent",
                        color: THEME.textMuted,
                        cursor: "pointer",
                        padding: "2px",
                        display: "inline-flex",
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>

              <div style={{ maxHeight: "280px", overflowY: "auto" }}>
                {notifications.length > 0 ? (
                  notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleNotificationRead(item.id)}
                      style={{
                        width: "100%",
                        border: "none",
                        borderBottom: "1px solid #eef4f0",
                        background: item.unread ? "#f3faf6" : THEME.surface,
                        padding: "11px 14px",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "10px",
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      {renderNotifIcon(item.type)}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                          <span style={{ fontSize: "12.5px", fontWeight: 600, color: THEME.textMain }}>
                            {item.title}
                          </span>
                          <span style={{ fontSize: "11px", color: THEME.textMuted, flexShrink: 0 }}>
                            {item.time}
                          </span>
                        </div>
                        <p style={{ margin: "3px 0 0", fontSize: "12px", color: THEME.textMuted, lineHeight: 1.4 }}>
                          {item.detail}
                        </p>
                      </div>
                      {item.unread && (
                        <span
                          style={{
                            width: "7px",
                            height: "7px",
                            borderRadius: "50%",
                            background: THEME.primary,
                            marginTop: "6px",
                            flexShrink: 0,
                          }}
                        />
                      )}
                    </button>
                  ))
                ) : (
                  <div style={{ padding: "28px 12px", textAlign: "center", fontSize: "12px", color: THEME.textMuted }}>
                    No active alerts.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div ref={profileAreaRef} style={{ position: "relative" }}>
          <button
            type="button"
            style={{
              ...styles.profileBtn,
              background: showProfileMenu ? THEME.primarySoft : THEME.inputBg,
            }}
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            aria-label="User menu"
          >
            <span style={styles.avatar}>SB</span>
            <span style={styles.profileTextWrap}>
              <span style={styles.profileName}>{adminName}</span>
              <span style={styles.profileRole}>{adminRole}</span>
            </span>
            <ChevronDown size={14} color={THEME.textMuted} />
          </button>

          {showProfileMenu && (
            <div style={{ ...styles.dropdown, ...styles.profileMenu }}>
              <div style={{ padding: "8px 10px", borderBottom: "1px solid #eef4f0", marginBottom: "4px" }}>
                <div style={{ fontSize: "12.5px", fontWeight: 700, color: THEME.textMain }}>{adminName}</div>
                <div style={{ fontSize: "11px", color: THEME.textMuted }}>{adminRole}</div>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileMenu(false)}
                style={styles.menuItem}
              >
                <Settings size={14} color={THEME.textMuted} />
                Settings
              </button>
              <button
                type="button"
                onClick={() => setShowProfileMenu(false)}
                style={{ ...styles.menuItem, color: "#dc2626", fontWeight: 600 }}
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}