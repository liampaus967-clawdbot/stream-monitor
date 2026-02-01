import React from "react";
import { Paper, Box, Typography, IconButton, CircularProgress } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";

interface StatusBarProps {
  lastUpdated: Date | null;
  loading: boolean;
  error: string | null;
  siteCount: number;
  onRefresh: () => void;
}

const formatTime = (date: Date | null): string => {
  if (!date) return "Never";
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
    <Paper
      elevation={2}
      sx={{
        position: "absolute",
        top: 10,
        left: 10,
        px: 2,
        py: 1,
        borderRadius: 2,
        background: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(10px)",
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: 2,
      }}
    >
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          Stream Monitor
        </Typography>
        <Typography variant="caption" sx={{ color: "#666" }}>
          {siteCount > 0 ? `${siteCount} gauges` : "Loading..."} | Updated:{" "}
          {formatTime(lastUpdated)}
        </Typography>
      </Box>

      {error && (
        <Typography variant="caption" sx={{ color: "#d32f2f" }}>
          Error loading data
        </Typography>
      )}

      <IconButton
        size="small"
        onClick={onRefresh}
        disabled={loading}
        sx={{
          backgroundColor: "#f5f5f5",
          "&:hover": { backgroundColor: "#e0e0e0" },
        }}
      >
        {loading ? (
          <CircularProgress size={18} />
        ) : (
          <RefreshIcon fontSize="small" />
        )}
      </IconButton>
    </Paper>
  );
};

export default StatusBar;
