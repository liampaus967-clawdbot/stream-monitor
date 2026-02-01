import React from "react";
import type { SiteData, TrendDirection } from "@/hooks/useLiveData";

interface GaugePopupProps {
  feature: any;
  liveData: SiteData | null;
  onClose: () => void;
}

const getStatusColor = (status: string | null): string => {
  if (!status) return "#94a3b8";
  const colorMap: Record<string, string> = {
    "Much Below Normal": "#dc2626",
    "Below Normal": "#f97316",
    Normal: "#22c55e",
    "Above Normal": "#3b82f6",
    "Much Above Normal": "#1e40af",
  };
  return colorMap[status] || "#94a3b8";
};

const formatFlow = (flow: number | null | undefined): string => {
  if (flow === null || flow === undefined) return "—";
  if (flow >= 1000) return `${(flow / 1000).toFixed(1)}K`;
  return flow.toFixed(0);
};

const getTrendIcon = (trend: TrendDirection) => {
  if (trend === "rising") return "↗";
  if (trend === "falling") return "↘";
  if (trend === "stable") return "→";
  return "—";
};

const getTrendColor = (trend: TrendDirection): string => {
  if (trend === "rising") return "#22c55e";
  if (trend === "falling") return "#ef4444";
  return "#94a3b8";
};

const GaugePopup: React.FC<GaugePopupProps> = ({ feature, liveData, onClose }) => {
  const properties = feature.properties || {};
  const siteName = properties.site_name || properties.name || "Stream Gauge";
  const siteId = properties.site_id || "—";
  const state = properties.state || liveData?.state || "";

  return (
    <div
      style={{
        position: "absolute",
        top: 16,
        right: 16,
        width: 320,
        borderRadius: 20,
        background: "rgba(255, 255, 255, 0.98)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(0, 0, 0, 0.06)",
        zIndex: 20,
        overflow: "hidden",
        boxShadow: "0 8px 40px rgba(0, 0, 0, 0.15)",
        animation: "fadeIn 0.2s ease-out",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "18px 20px",
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          color: "#fff",
          position: "relative",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            width: 28,
            height: 28,
            borderRadius: 8,
            border: "none",
            background: "rgba(255, 255, 255, 0.1)",
            color: "rgba(255, 255, 255, 0.8)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)"}
          onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)"}
        >
          ×
        </button>
        
        <div style={{ 
          fontSize: 11, 
          fontWeight: 600, 
          color: "rgba(255, 255, 255, 0.5)",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          marginBottom: 6,
        }}>
          USGS {siteId} {state && `• ${state}`}
        </div>
        <div style={{ 
          fontSize: 17, 
          fontWeight: 600,
          lineHeight: 1.3,
          paddingRight: 24,
        }}>
          {siteName}
        </div>
      </div>

      {liveData ? (
        <>
          {/* Main Stats */}
          <div style={{ padding: "20px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {/* Flow */}
              <div>
                <div style={{ 
                  fontSize: 10, 
                  fontWeight: 600, 
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  marginBottom: 6,
                }}>
                  Current Flow
                </div>
                <div style={{ 
                  fontSize: 28, 
                  fontWeight: 700, 
                  color: "#0f172a",
                  lineHeight: 1,
                }}>
                  {formatFlow(liveData.flow)}
                  <span style={{ fontSize: 12, fontWeight: 500, color: "#64748b", marginLeft: 4 }}>
                    cfs
                  </span>
                </div>
              </div>

              {/* Percentile */}
              <div>
                <div style={{ 
                  fontSize: 10, 
                  fontWeight: 600, 
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  marginBottom: 6,
                }}>
                  Percentile
                </div>
                <div style={{ 
                  fontSize: 28, 
                  fontWeight: 700, 
                  color: getStatusColor(liveData.flow_status),
                  lineHeight: 1,
                }}>
                  {liveData.percentile !== null ? Math.round(liveData.percentile) : "—"}
                  <span style={{ fontSize: 14, fontWeight: 500 }}>%</span>
                </div>
              </div>
            </div>

            {/* Status Badge */}
            {liveData.flow_status && (
              <div
                style={{
                  marginTop: 16,
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: `${getStatusColor(liveData.flow_status)}15`,
                  border: `1px solid ${getStatusColor(liveData.flow_status)}30`,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    background: getStatusColor(liveData.flow_status),
                    boxShadow: `0 2px 8px ${getStatusColor(liveData.flow_status)}50`,
                  }}
                />
                <span style={{ 
                  fontSize: 13, 
                  fontWeight: 600, 
                  color: getStatusColor(liveData.flow_status),
                }}>
                  {liveData.flow_status}
                </span>
              </div>
            )}
          </div>

          {/* Secondary Stats */}
          <div
            style={{
              padding: "16px 20px",
              borderTop: "1px solid rgba(0, 0, 0, 0.06)",
              background: "rgba(0, 0, 0, 0.02)",
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 12,
            }}
          >
            {/* Gage Height */}
            <div style={{ textAlign: "center" }}>
              <div style={{ 
                fontSize: 9, 
                fontWeight: 600, 
                color: "#94a3b8",
                textTransform: "uppercase",
                marginBottom: 4,
              }}>
                Gage Ht
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#334155" }}>
                {liveData.gage_height ? `${liveData.gage_height.toFixed(1)} ft` : "—"}
              </div>
            </div>

            {/* Water Temp */}
            <div style={{ textAlign: "center" }}>
              <div style={{ 
                fontSize: 9, 
                fontWeight: 600, 
                color: "#94a3b8",
                textTransform: "uppercase",
                marginBottom: 4,
              }}>
                Water Temp
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#334155" }}>
                {liveData.water_temp != null ? `${(liveData.water_temp * 9/5 + 32).toFixed(0)}°F` : "—"}
              </div>
            </div>

            {/* Trend */}
            <div style={{ textAlign: "center" }}>
              <div style={{ 
                fontSize: 9, 
                fontWeight: 600, 
                color: "#94a3b8",
                textTransform: "uppercase",
                marginBottom: 4,
              }}>
                Trend
              </div>
              <div style={{ 
                fontSize: 15, 
                fontWeight: 600, 
                color: getTrendColor(liveData.trend),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
              }}>
                <span>{getTrendIcon(liveData.trend)}</span>
                <span style={{ fontSize: 12 }}>
                  {liveData.trend === "rising" ? "Rising" : liveData.trend === "falling" ? "Falling" : "Stable"}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Link */}
          <div style={{ padding: "12px 20px", borderTop: "1px solid rgba(0, 0, 0, 0.06)" }}>
            <a
              href={`https://waterdata.usgs.gov/nwis/uv?site_no=${siteId}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                padding: "10px",
                borderRadius: 10,
                background: "#f1f5f9",
                color: "#3b82f6",
                textDecoration: "none",
                fontSize: 12,
                fontWeight: 600,
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#e2e8f0";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#f1f5f9";
              }}
            >
              <span>View on USGS</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M7 17L17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </a>
          </div>
        </>
      ) : (
        <div style={{ 
          padding: 32, 
          textAlign: "center",
          color: "#94a3b8",
          fontSize: 13,
        }}>
          No live data available
        </div>
      )}
    </div>
  );
};

export default GaugePopup;
