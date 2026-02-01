import React from "react";
import type { ColorMode } from "@/components/StreamMonitorApp";

interface LegendItem {
  label: string;
  color: string;
}

const flowStatusItems: LegendItem[] = [
  { label: "Much Above (95-100%)", color: "#00008B" },
  { label: "Above Normal (75-95%)", color: "#4169E1" },
  { label: "Normal (25-75%)", color: "#22c55e" },
  { label: "Below Normal (5-25%)", color: "#f97316" },
  { label: "Much Below (0-5%)", color: "#dc2626" },
];

const trendStatusItems: LegendItem[] = [
  { label: "Rising", color: "#22c55e" },
  { label: "Stable", color: "#a3a3a3" },
  { label: "Falling", color: "#ef4444" },
];

const waterTempItems: LegendItem[] = [
  { label: "> 86°F Very Hot", color: "#dc2626" },
  { label: "77-86°F Hot", color: "#f97316" },
  { label: "68-77°F Warm", color: "#eab308" },
  { label: "59-68°F Moderate", color: "#22c55e" },
  { label: "50-59°F Cool", color: "#06b6d4" },
  { label: "41-50°F Cold", color: "#3b82f6" },
  { label: "< 41°F Very Cold", color: "#1e40af" },
];

const waterTempTrendItems: LegendItem[] = [
  { label: "Warming", color: "#ef4444" },
  { label: "Stable", color: "#a3a3a3" },
  { label: "Cooling", color: "#3b82f6" },
];

interface LegendProps {
  showDrought?: boolean;
  showFlood?: boolean;
  colorMode?: ColorMode;
  onColorModeChange?: (mode: ColorMode) => void;
}

const modeConfig: Record<ColorMode, { title: string; icon: string; items: LegendItem[]; footer: string }> = {
  flow_status: {
    title: "Flow Status",
    icon: "💧",
    items: flowStatusItems,
    footer: "Based on historical percentiles",
  },
  trend: {
    title: "Flow Trend",
    icon: "📈",
    items: trendStatusItems,
    footer: "48-hour flow analysis",
  },
  water_temp: {
    title: "Water Temp",
    icon: "🌡️",
    items: waterTempItems,
    footer: "Current temperature (°F)",
  },
  water_temp_trend: {
    title: "Temp Trend",
    icon: "🔥",
    items: waterTempTrendItems,
    footer: "48-hour temp analysis",
  },
};

const Legend: React.FC<LegendProps> = ({
  colorMode = "flow_status",
  onColorModeChange,
}) => {
  const config = modeConfig[colorMode];
  const modes: ColorMode[] = ["flow_status", "trend", "water_temp", "water_temp_trend"];

  return (
    <div
      style={{
        position: "absolute",
        bottom: 40,
        left: 16,
        borderRadius: 16,
        background: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(0, 0, 0, 0.06)",
        zIndex: 10,
        width: 200,
        overflow: "hidden",
        boxShadow: "0 4px 24px rgba(0, 0, 0, 0.12)",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "14px 16px 12px",
          borderBottom: "1px solid rgba(0, 0, 0, 0.06)",
          background: "rgba(0, 0, 0, 0.02)",
        }}
      >
        <div style={{ 
          fontSize: 14, 
          fontWeight: 600, 
          color: "#0f172a",
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}>
          <span>{config.icon}</span>
          {config.title}
        </div>
      </div>

      {/* Mode Switcher */}
      {onColorModeChange && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 4,
            padding: "10px 12px",
            borderBottom: "1px solid rgba(0, 0, 0, 0.06)",
          }}
        >
          {modes.map((mode) => {
            const isActive = mode === colorMode;
            const labels: Record<ColorMode, string> = {
              flow_status: "Flow",
              trend: "Trend",
              water_temp: "Temp",
              water_temp_trend: "T.Trnd",
            };
            return (
              <button
                key={mode}
                onClick={() => onColorModeChange(mode)}
                style={{
                  padding: "6px 4px",
                  borderRadius: 8,
                  border: "none",
                  fontSize: 10,
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                  background: isActive 
                    ? "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)" 
                    : "rgba(0, 0, 0, 0.04)",
                  color: isActive ? "#fff" : "#64748b",
                  boxShadow: isActive ? "0 2px 8px rgba(59, 130, 246, 0.3)" : "none",
                }}
              >
                {labels[mode]}
              </button>
            );
          })}
        </div>
      )}

      {/* Legend Items */}
      <div style={{ padding: "12px 16px" }}>
        {config.items.map((item, idx) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "5px 0",
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                background: item.color,
                boxShadow: `0 2px 6px ${item.color}40`,
                flexShrink: 0,
              }}
            />
            <span style={{ 
              fontSize: 11, 
              color: "#475569",
              fontWeight: 500,
            }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: "10px 16px",
          borderTop: "1px solid rgba(0, 0, 0, 0.06)",
          background: "rgba(0, 0, 0, 0.02)",
        }}
      >
        <div style={{ 
          fontSize: 10, 
          color: "#94a3b8",
          fontWeight: 500,
        }}>
          {config.footer}
        </div>
      </div>
    </div>
  );
};

export default Legend;
