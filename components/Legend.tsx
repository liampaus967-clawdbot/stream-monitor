import React from "react";
import { Paper, Box, Typography, Divider, ToggleButton, ToggleButtonGroup } from "@mui/material";
import type { ColorMode } from "@/components/StreamMonitorApp";

interface LegendItem {
  label: string;
  color: string;
}

const flowStatusItems: LegendItem[] = [
  { label: "Much Above Normal (95-100%)", color: "#00008B" },
  { label: "Above Normal (75-95%)", color: "#4169E1" },
  { label: "Normal (25-75%)", color: "#32CD32" },
  { label: "Below Normal (5-25%)", color: "#FF6347" },
  { label: "Much Below Normal (0-5%)", color: "#8B0000" },
];

const trendStatusItems: LegendItem[] = [
  { label: "Rising", color: "#ef4444" },
  { label: "Falling", color: "#22c55e" },
  { label: "Stable", color: "rgb(173, 163, 70)" },
];

const waterTempItems: LegendItem[] = [
  { label: "> 86°F (Very Hot)", color: "#dc2626" },
  { label: "77-86°F (Hot)", color: "#f97316" },
  { label: "68-77°F (Warm)", color: "#eab308" },
  { label: "59-68°F (Moderate)", color: "#22c55e" },
  { label: "50-59°F (Cool)", color: "#06b6d4" },
  { label: "41-50°F (Cold)", color: "#3b82f6" },
  { label: "< 41°F (Very Cold)", color: "#1e40af" },
];

const waterTempTrendItems: LegendItem[] = [
  { label: "Warming", color: "#ef4444" },
  { label: "Cooling", color: "#3b82f6" },
  { label: "Stable", color: "rgb(173, 163, 70)" },
];

interface LegendSectionProps {
  title: string;
  items: LegendItem[];
}

const LegendSection: React.FC<LegendSectionProps> = ({ title, items }) => (
  <Box sx={{ mb: 1.5 }}>
    <Typography
      variant="caption"
      sx={{ fontWeight: 600, color: "#666", textTransform: "uppercase" }}
    >
      {title}
    </Typography>
    <Box sx={{ mt: 0.5 }}>
      {items.map((item) => (
        <Box
          key={item.label}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            py: 0.25,
          }}
        >
          <Box
            sx={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: item.color,
              border: "1px solid rgba(0,0,0,0.2)",
              flexShrink: 0,
            }}
          />
          <Typography variant="caption" sx={{ fontSize: "0.7rem" }}>
            {item.label}
          </Typography>
        </Box>
      ))}
    </Box>
  </Box>
);

interface LegendProps {
  showDrought?: boolean;
  showFlood?: boolean;
  colorMode?: ColorMode;
  onColorModeChange?: (mode: ColorMode) => void;
}

const getLegendTitle = (colorMode: ColorMode): string => {
  switch (colorMode) {
    case "flow_status":
      return "Flow Status";
    case "trend":
      return "Flow Trend";
    case "water_temp":
      return "Water Temperature";
    case "water_temp_trend":
      return "Temp Trend";
    default:
      return "Status";
  }
};

const getLegendItems = (colorMode: ColorMode): { title: string; items: LegendItem[] } => {
  switch (colorMode) {
    case "flow_status":
      return { title: "Flow Percentile", items: flowStatusItems };
    case "trend":
      return { title: "Trend Direction", items: trendStatusItems };
    case "water_temp":
      return { title: "Temperature Range", items: waterTempItems };
    case "water_temp_trend":
      return { title: "Temperature Trend", items: waterTempTrendItems };
    default:
      return { title: "Flow Percentile", items: flowStatusItems };
  }
};

const getFooterText = (colorMode: ColorMode): string => {
  switch (colorMode) {
    case "flow_status":
      return "Based on historical percentiles";
    case "trend":
      return "Based on 48-hour flow analysis";
    case "water_temp":
      return "Current water temperature (°F)";
    case "water_temp_trend":
      return "Based on 48-hour temp analysis";
    default:
      return "";
  }
};

const Legend: React.FC<LegendProps> = ({
  colorMode = "flow_status",
  onColorModeChange,
}) => {
  const legendData = getLegendItems(colorMode);

  const handleModeChange = (
    _event: React.MouseEvent<HTMLElement>,
    newMode: ColorMode | null
  ) => {
    if (newMode !== null && onColorModeChange) {
      onColorModeChange(newMode);
    }
  };

  return (
    <Paper
      elevation={3}
      sx={{
        position: "absolute",
        bottom: 40,
        left: 10,
        p: 1.5,
        borderRadius: 2,
        background: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(10px)",
        zIndex: 10,
        maxWidth: 240,
        maxHeight: "70vh",
        overflowY: "auto",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {getLegendTitle(colorMode)}
        </Typography>
      </Box>

      {onColorModeChange && (
        <Box sx={{ mb: 1.5 }}>
          <ToggleButtonGroup
            value={colorMode}
            exclusive
            onChange={handleModeChange}
            size="small"
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 0.5,
              "& .MuiToggleButton-root": {
                fontSize: "0.65rem",
                padding: "4px 8px",
                textTransform: "none",
                border: "1px solid #ccc",
                "&.Mui-selected": {
                  backgroundColor: "#4169E1",
                  color: "#fff",
                  "&:hover": {
                    backgroundColor: "#3158c9",
                  },
                },
              },
            }}
          >
            <ToggleButton value="flow_status">
              Flow
            </ToggleButton>
            <ToggleButton value="trend">
              Trend
            </ToggleButton>
            <ToggleButton value="water_temp">
              Temp
            </ToggleButton>
            <ToggleButton value="water_temp_trend">
              Temp Trend
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      )}

      <LegendSection title={legendData.title} items={legendData.items} />

      <Divider sx={{ my: 1 }} />
      <Typography
        variant="caption"
        sx={{ fontSize: "0.65rem", color: "#888", display: "block" }}
      >
        {getFooterText(colorMode)}
      </Typography>
    </Paper>
  );
};

export default Legend;
