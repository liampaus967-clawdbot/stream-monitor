import React from "react";

interface StatusBarProps {
  lastUpdated: Date | null;
  loading: boolean;
  error: string | null;
  siteCount: number;
  onRefresh: () => void;
}

const formatTime = (date: Date | null): string => {
  if (!date) return "—";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const StatusBar: React.FC<StatusBarProps> = ({
  lastUpdated,
  loading,
  error,
  siteCount,
  onRefresh,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 16,
        left: 16,
        padding: "14px 20px",
        borderRadius: 16,
        background: "rgba(15, 23, 42, 0.9)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: 16,
        boxShadow: "0 4px 24px rgba(0, 0, 0, 0.25)",
      }}
    >
      {/* Logo/Icon */}
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 2px 8px rgba(59, 130, 246, 0.4)",
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      </div>

      {/* Title & Stats */}
      <div>
        <div style={{ 
          fontSize: 15, 
          fontWeight: 600, 
          color: "#fff",
          letterSpacing: "-0.01em",
        }}>
          Stream Monitor
        </div>
        <div style={{ 
          fontSize: 12, 
          color: "rgba(255, 255, 255, 0.6)",
          marginTop: 2,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}>
          {siteCount > 0 ? (
            <>
              <span style={{ 
                color: "#22c55e",
                fontWeight: 500,
              }}>
                {siteCount.toLocaleString()} gauges
              </span>
              <span style={{ color: "rgba(255,255,255,0.3)" }}>•</span>
            </>
          ) : null}
          <span>Updated {formatTime(lastUpdated)}</span>
        </div>
      </div>

      {/* Divider */}
      <div style={{ 
        width: 1, 
        height: 32, 
        background: "rgba(255, 255, 255, 0.1)",
        marginLeft: 4,
      }} />

      {/* Refresh Button */}
      <button
        onClick={onRefresh}
        disabled={loading}
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          border: "none",
          background: loading ? "rgba(255, 255, 255, 0.05)" : "rgba(255, 255, 255, 0.1)",
          color: "#fff",
          cursor: loading ? "default" : "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "all 0.2s ease",
        }}
        onMouseEnter={(e) => {
          if (!loading) e.currentTarget.style.background = "rgba(255, 255, 255, 0.15)";
        }}
        onMouseLeave={(e) => {
          if (!loading) e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
        }}
      >
        {loading ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ animation: "spin 1s linear infinite" }}>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
            <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
            <path d="M16 21h5v-5" />
          </svg>
        )}
      </button>

      {/* Error indicator */}
      {error && (
        <div style={{
          position: "absolute",
          bottom: -8,
          left: "50%",
          transform: "translateX(-50%)",
          padding: "4px 10px",
          borderRadius: 6,
          background: "#dc2626",
          fontSize: 11,
          fontWeight: 500,
          color: "#fff",
          whiteSpace: "nowrap",
        }}>
          Connection error
        </div>
      )}
    </div>
  );
};

export default StatusBar;
