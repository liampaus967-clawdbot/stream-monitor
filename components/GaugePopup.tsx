import React from "react";
import { Paper, Box, Typography, IconButton, Chip } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import ThermostatIcon from "@mui/icons-material/Thermostat";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingFlatIcon from "@mui/icons-material/TrendingFlat";
import type { SiteData, TrendDirection } from "@/hooks/useLiveData";

interface GaugePopupProps {
  feature: any;
  liveData: SiteData | null;
  onClose: () => void;
}

const getStatusColor = (status: string | null): string => {
  if (!status) return "#808080";

  const colorMap: Record<string, string> = {
    "Much Below Normal": "#8B0000",
    "Below Normal": "#FF6347",
    Normal: "#32CD32",
    "Above Normal": "#4169E1",
    "Much Above Normal": "#00008B",
    "D0 - Abnormally Dry": "#FFFF00",
    "D1 - Moderate Drought": "#FCD37F",
    "D2 - Severe Drought": "#FFAA00",
    "D3 - Extreme Drought": "#E60000",
    "D4 - Exceptional Drought": "#730000",
    "Action Stage": "#FFFF00",
    "Minor Flood": "#FF9900",
    "Moderate Flood": "#FF0000",
    "Major Flood": "#CC00CC",
  };

  return colorMap[status] || "#808080";
};

const formatFlow = (flow: number | null | undefined): string => {
  if (flow === null || flow === undefined) return "N/A";
  if (flow >= 1000) {
    return `${(flow / 1000).toFixed(1)}K cfs`;
  }
  return `${flow.toFixed(1)} cfs`;
};

const getTrendIcon = (trend: TrendDirection) => {
  switch (trend) {
    case "rising":
      return <TrendingUpIcon sx={{ color: "#22c55e", fontSize: 20 }} />;
    case "falling":
      return <TrendingDownIcon sx={{ color: "#ef4444", fontSize: 20 }} />;
    case "stable":
      return <TrendingFlatIcon sx={{ color: "#6b7280", fontSize: 20 }} />;
    default:
      return <TrendingFlatIcon sx={{ color: "#9ca3af", fontSize: 20 }} />;
  }
};

const getTrendLabel = (trend: TrendDirection): string => {
  switch (trend) {
    case "rising":
      return "Rising";
    case "falling":
      return "Falling";
    case "stable":
      return "Stable";
    case "unknown":
      return "Unknown";
    default:
      return "N/A";
  }
};

const getTrendColor = (trend: TrendDirection): string => {
  switch (trend) {
    case "rising":
      return "#22c55e";
    case "falling":
      return "#ef4444";
    case "stable":
      return "#6b7280";
    default:
      return "#9ca3af";
  }
};

const formatTrendRate = (rate: number | null): string => {
  if (rate === null) return "";
  const sign = rate >= 0 ? "+" : "";
  return `${sign}${rate.toFixed(1)}%/hr`;
};

const formatTemperature = (temp: number | null | undefined): string => {
  if (temp === null || temp === undefined) return "N/A";
  return `${temp.toFixed(1)}°C`;
};

const getTempTrendIcon = (trend: TrendDirection) => {
  switch (trend) {
    case "rising":
      return <TrendingUpIcon sx={{ color: "#ef4444", fontSize: 18 }} />; // Warming = red
    case "falling":
      return <TrendingDownIcon sx={{ color: "#3b82f6", fontSize: 18 }} />; // Cooling = blue
    case "stable":
      return <TrendingFlatIcon sx={{ color: "#6b7280", fontSize: 18 }} />;
    default:
      return null;
  }
};

const getTempTrendLabel = (trend: TrendDirection): string => {
  switch (trend) {
    case "rising":
      return "Warming";
    case "falling":
      return "Cooling";
    case "stable":
      return "Stable";
    default:
      return "";
  }
};

const getTempTrendColor = (trend: TrendDirection): string => {
  switch (trend) {
    case "rising":
      return "#ef4444"; // Warming = red
    case "falling":
      return "#3b82f6"; // Cooling = blue
    case "stable":
      return "#6b7280";
    default:
      return "#9ca3af";
  }
};

const GaugePopup: React.FC<GaugePopupProps> = ({
  feature,
  liveData,
  onClose,
}) => {
  const properties = feature.properties || {};
  const siteName = properties.site_name || properties.name || "Unknown Site";
  const siteId = properties.site_id || "N/A";
  const state = properties.state || liveData?.state || "";

  return (
    <Paper
      elevation={4}
      sx={{
        position: "absolute",
        top: 80,
        right: 10,
        p: 2,
        borderRadius: 2,
        background: "rgba(255,255,255,0.98)",
        backdropFilter: "blur(10px)",
        zIndex: 20,
        minWidth: 280,
        maxWidth: 350,
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          mb: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WaterDropIcon sx={{ color: "#4169E1" }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {siteName}
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ mt: -0.5 }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Typography variant="caption" sx={{ color: "#666", display: "block" }}>
        USGS Site: {siteId} {state && `| ${state}`}
      </Typography>

      {liveData ? (
        <Box sx={{ mt: 2 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 1.5,
              mb: 2,
            }}
          >
            <Box>
              <Typography
                variant="caption"
                sx={{ color: "#888", textTransform: "uppercase" }}
              >
                Current Flow
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {formatFlow(liveData.flow)}
              </Typography>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: "#888", textTransform: "uppercase" }}
              >
                Percentile
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {liveData.percentile !== null
                  ? `${liveData.percentile.toFixed(1)}%`
                  : "N/A"}
              </Typography>
            </Box>

            {liveData.gage_height && (
              <Box>
                <Typography
                  variant="caption"
                  sx={{ color: "#888", textTransform: "uppercase" }}
                >
                  Gage Height
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {liveData.gage_height.toFixed(2)} ft
                </Typography>
              </Box>
            )}

            {liveData.water_temp !== null && liveData.water_temp !== undefined && (
              <Box>
                <Typography
                  variant="caption"
                  sx={{ color: "#888", textTransform: "uppercase" }}
                >
                  Water Temp
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <ThermostatIcon sx={{ color: "#f97316", fontSize: 20 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {formatTemperature(liveData.water_temp)}
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
            {liveData.flow_status && (
              <Chip
                label={liveData.flow_status}
                size="small"
                sx={{
                  backgroundColor: getStatusColor(liveData.flow_status),
                  color: ["Normal", "Above Normal"].includes(
                    liveData.flow_status
                  )
                    ? "#fff"
                    : "#fff",
                  fontWeight: 600,
                  fontSize: "0.7rem",
                }}
              />
            )}

            {liveData.drought_status && (
              <Chip
                label={liveData.drought_status}
                size="small"
                sx={{
                  backgroundColor: getStatusColor(liveData.drought_status),
                  color:
                    liveData.drought_status.includes("D0") ||
                    liveData.drought_status.includes("D1")
                      ? "#333"
                      : "#fff",
                  fontWeight: 600,
                  fontSize: "0.7rem",
                }}
              />
            )}

            {liveData.flood_status && (
              <Chip
                label={liveData.flood_status}
                size="small"
                sx={{
                  backgroundColor: getStatusColor(liveData.flood_status),
                  color: liveData.flood_status === "Action Stage" ? "#333" : "#fff",
                  fontWeight: 600,
                  fontSize: "0.7rem",
                }}
              />
            )}
          </Box>

          {/* Flow Trend Section */}
          {liveData.trend && liveData.trend !== "unknown" && (
            <Box
              sx={{
                mt: 2,
                pt: 1.5,
                borderTop: "1px solid #eee",
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: "#888", textTransform: "uppercase", display: "block", mb: 0.5 }}
              >
                Flow Trend
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {getTrendIcon(liveData.trend)}
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, color: getTrendColor(liveData.trend) }}
                >
                  {getTrendLabel(liveData.trend)}
                </Typography>
                {liveData.trend_rate !== null && (
                  <Chip
                    label={formatTrendRate(liveData.trend_rate)}
                    size="small"
                    sx={{
                      backgroundColor: getTrendColor(liveData.trend),
                      color: "#fff",
                      fontWeight: 600,
                      fontSize: "0.65rem",
                      height: 20,
                    }}
                  />
                )}
                {liveData.trend === "falling" && liveData.hours_since_peak !== null && (
                  <Typography variant="caption" sx={{ color: "#888", ml: "auto" }}>
                    {liveData.hours_since_peak.toFixed(1)}h since peak
                  </Typography>
                )}
              </Box>
            </Box>
          )}

          {/* Water Temperature Trend Section */}
          {liveData.water_temp_trend && liveData.water_temp_trend !== "unknown" && (
            <Box
              sx={{
                mt: 1.5,
                pt: 1.5,
                borderTop: "1px solid #eee",
              }}
            >
              <Typography
                variant="caption"
                sx={{ color: "#888", textTransform: "uppercase", display: "block", mb: 0.5 }}
              >
                Temp Trend
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {getTempTrendIcon(liveData.water_temp_trend)}
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, color: getTempTrendColor(liveData.water_temp_trend) }}
                >
                  {getTempTrendLabel(liveData.water_temp_trend)}
                </Typography>
              </Box>
            </Box>
          )}
        </Box>
      ) : (
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" sx={{ color: "#888" }}>
            No live data available for this site.
          </Typography>
        </Box>
      )}

      <Box sx={{ mt: 2, pt: 1, borderTop: "1px solid #eee" }}>
        <Typography
          variant="caption"
          component="a"
          href={`https://waterdata.usgs.gov/nwis/uv?site_no=${siteId}`}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            color: "#4169E1",
            textDecoration: "none",
            "&:hover": { textDecoration: "underline" },
          }}
        >
          View on USGS WaterWatch
        </Typography>
      </Box>
    </Paper>
  );
};

export default GaugePopup;
