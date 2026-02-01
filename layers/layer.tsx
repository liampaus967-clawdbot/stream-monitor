// Use any type for LayerProps to support custom Mapbox expressions
type LayerProps = any;
type MapboxMap = any;

// Flow Status Color Scheme (from FRONTEND_ARCHITECTURE.md)
// | Status              | Percentile Range | Color      | Hex       |
// |---------------------|------------------|------------|-----------|
// | Much Below Normal   | 0-5              | Dark Red   | #8B0000   |
// | Below Normal        | 5-25             | Orange Red | #FF6347   |
// | Normal              | 25-75            | Green      | #32CD32   |
// | Above Normal        | 75-95            | Royal Blue | #4169E1   |
// | Much Above Normal   | 95-100           | Dark Blue  | #00008B   |
// | No Data             | -                | Gray       | #808080   |

// Drought Status (USDM) colors
// | Status                    | Percentile | Color     | Hex       |
// |---------------------------|------------|-----------|-----------|
// | D0 - Abnormally Dry       | <30        | Yellow    | #FFFF00   |
// | D1 - Moderate Drought     | <20        | Tan       | #FCD37F   |
// | D2 - Severe Drought       | <10        | Orange    | #FFAA00   |
// | D3 - Extreme Drought      | <5         | Red       | #E60000   |
// | D4 - Exceptional Drought  | <2         | Dark Red  | #730000   |

// Flood Status (NWS) colors
// | Status         | Color  | Hex       |
// |----------------|--------|-----------|
// | Action Stage   | Yellow | #FFFF00   |
// | Minor Flood    | Orange | #FF9900   |
// | Moderate Flood | Red    | #FF0000   |
// | Major Flood    | Purple | #CC00CC   |

// Trend Status colors
// | Trend   | Color      | Hex       |
// |---------|------------|-----------|
// | Rising  | Green      | #22c55e   |
// | Falling | Red        | #ef4444   |
// | Stable  | Gray       | #6b7280   |
// | Unknown | Light Gray | #9ca3af   |

// Color expression for flow status (default mode)
export const getFlowStatusColorExpression = (): any => [
  "case",
  ["==", ["feature-state", "flow_status"], "Much Below Normal"], "#dc2626",
  ["==", ["feature-state", "flow_status"], "Below Normal"], "#f97316",
  ["==", ["feature-state", "flow_status"], "Normal"], "#22c55e",
  ["==", ["feature-state", "flow_status"], "Above Normal"], "#3b82f6",
  ["==", ["feature-state", "flow_status"], "Much Above Normal"], "#1e40af",
  "rgba(0, 0, 0, 0)", // Default transparent
];

// Color expression for trend status
export const getTrendColorExpression = (): any => [
  "case",
  ["==", ["feature-state", "trend"], "rising"], "#22c55e",   // Green
  ["==", ["feature-state", "trend"], "falling"], "#ef4444", // Red
  ["==", ["feature-state", "trend"], "stable"], "rgb(170, 159, 59)",  // Tan
  ["==", ["feature-state", "trend"], "unknown"], "rgba(0, 0, 0, 0)", // Transparent
  "rgba(0, 0, 0, 0)", // Default
];

// Water Temperature Color Scheme
// Uses a gradient from cold (blue) to warm (red)
// | Temp Range (°F) | Color        | Hex       |
// |-----------------|--------------|-----------|
// | < 41            | Dark Blue    | #1e40af   |
// | 41-50           | Blue         | #3b82f6   |
// | 50-59           | Cyan         | #06b6d4   |
// | 59-68           | Green        | #22c55e   |
// | 68-77           | Yellow       | #eab308   |
// | 77-86           | Orange       | #f97316   |
// | > 86            | Red          | #dc2626   |
// | No Data         | Transparent  | rgba(0,0,0,0) |

// Color expression for water temperature
export const getWaterTempColorExpression = (): any => [
  "case",
  ["==", ["feature-state", "water_temp"], null], "rgba(0, 0, 0, 0)",
  ["<", ["feature-state", "water_temp"], 41], "#1e40af",    // Dark Blue - Very Cold (<41°F)
  ["<", ["feature-state", "water_temp"], 50], "#3b82f6",   // Blue - Cold (41-50°F)
  ["<", ["feature-state", "water_temp"], 59], "#06b6d4",   // Cyan - Cool (50-59°F)
  ["<", ["feature-state", "water_temp"], 68], "#22c55e",   // Green - Moderate (59-68°F)
  ["<", ["feature-state", "water_temp"], 77], "#eab308",   // Yellow - Warm (68-77°F)
  ["<", ["feature-state", "water_temp"], 86], "#f97316",   // Orange - Hot (77-86°F)
  [">=", ["feature-state", "water_temp"], 86], "#dc2626",  // Red - Very Hot (>86°F)
  "rgba(0, 0, 0, 0)", // Default (no data)
];

// Color expression for water temperature trend
export const getWaterTempTrendColorExpression = (): any => [
  "case",
  ["==", ["feature-state", "water_temp_trend"], "rising"], "#ef4444",   // Red (warming)
  ["==", ["feature-state", "water_temp_trend"], "falling"], "#3b82f6", // Blue (cooling)
  ["==", ["feature-state", "water_temp_trend"], "stable"], "rgb(170, 159, 59)",  // Tan
  ["==", ["feature-state", "water_temp_trend"], "unknown"], "rgba(0, 0, 0, 0)", // Transparent
  "rgba(0, 0, 0, 0)", // Default
];

export const flowGaugeLayer: LayerProps = {
  id: "flowGaugeLayer",
  type: "circle",
  source: "flowGaugeSource",
  "source-layer": "937c26bd5b033f074a6e",
  paint: {
    "circle-radius": [
      "interpolate",
      ["linear"],
      ["zoom"],
      4, 3,
      8, 6,
      12, 10,
    ],
    // Priority: Flood > Drought > Flow Status
    // Uses feature-state which is set dynamically from S3 data
    // IMPORTANT: For feature-state to work, promoteId must be configured in Mapbox Studio
    // on the tileset itself, not just in the source configuration
    "circle-color": [
      "case",
      // Flow status checks (most common)
      ["==", ["feature-state", "flow_status"], "Much Below Normal"], "#8B0000",
      ["==", ["feature-state", "flow_status"], "Below Normal"], "#FF6347",
      ["==", ["feature-state", "flow_status"], "Normal"], "#32CD32",
      ["==", ["feature-state", "flow_status"], "Above Normal"], "#4169E1",
      ["==", ["feature-state", "flow_status"], "Much Above Normal"], "#00008B",
      // Flood status (commented out for now, uncomment when needed)
      // ["==", ["feature-state", "flood_status"], "Major Flood"], "#CC00CC",
      // ["==", ["feature-state", "flood_status"], "Moderate Flood"], "#FF0000",
      // ["==", ["feature-state", "flood_status"], "Minor Flood"], "#FF9900",
      // ["==", ["feature-state", "flood_status"], "Action Stage"], "#FFFF00",
      // Drought status (commented out for now, uncomment when needed)
      // ["==", ["feature-state", "drought_status"], "D4 - Exceptional Drought"], "#730000",
      // ["==", ["feature-state", "drought_status"], "D3 - Extreme Drought"], "#E60000",
      // ["==", ["feature-state", "drought_status"], "D2 - Severe Drought"], "#FFAA00",
      // ["==", ["feature-state", "drought_status"], "D1 - Moderate Drought"], "#FCD37F",
      // ["==", ["feature-state", "drought_status"], "D0 - Abnormally Dry"], "#FFFF00",
      "rgba(0, 0, 0, 0)", // No data / fully transparent (fallback when feature-state is null or doesn't match)
    ] as any,
    "circle-opacity": 0.9,
    "circle-stroke-width": [
      "case",
      // Add thick stroke for flood conditions
      ["!=", ["feature-state", "flood_status"], null], 3,
      1,
    ] as any,
    "circle-stroke-color": [
      "case",
      ["!=", ["feature-state", "flood_status"], null], "rgba(0, 0, 0, 0)",
      "rgba(0, 0, 0, 0)",
    ] as any,
  },
};

// --- Trend Symbol Layers ---

// Register SVG trend icons on the map instance
export function loadTrendIcons(map: MapboxMap): void {
  const size = 20;
  const icons: [string, (ctx: CanvasRenderingContext2D, s: number) => void][] = [
    [
      "trend-arrow-up",
      (ctx, s) => {
        // Upward-pointing chevron/triangle — red for rising flow
        ctx.beginPath();
        ctx.moveTo(s / 2, 3);
        ctx.lineTo(s - 3, s - 3);
        ctx.lineTo(3, s - 3);
        ctx.closePath();
        ctx.fillStyle = "#ef4444";
        ctx.fill();
      },
    ],
    [
      "trend-arrow-down",
      (ctx, s) => {
        // Downward-pointing chevron/triangle — green for falling flow
        ctx.beginPath();
        ctx.moveTo(3, 3);
        ctx.lineTo(s - 3, 3);
        ctx.lineTo(s / 2, s - 3);
        ctx.closePath();
        ctx.fillStyle = "#22c55e";
        ctx.fill();
      },
    ],
    [
      "trend-circle",
      (ctx, s) => {
        // Small filled circle (dot) — tan for stable
        ctx.beginPath();
        ctx.arc(s / 2, s / 2, s / 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgb(170, 159, 59)";
        ctx.fill();
      },
    ],
    // Water temperature trend icons
    [
      "temp-trend-arrow-up",
      (ctx, s) => {
        // Upward-pointing triangle — red for warming
        ctx.beginPath();
        ctx.moveTo(s / 2, 3);
        ctx.lineTo(s - 3, s - 3);
        ctx.lineTo(3, s - 3);
        ctx.closePath();
        ctx.fillStyle = "#ef4444";
        ctx.fill();
      },
    ],
    [
      "temp-trend-arrow-down",
      (ctx, s) => {
        // Downward-pointing triangle — blue for cooling
        ctx.beginPath();
        ctx.moveTo(3, 3);
        ctx.lineTo(s - 3, 3);
        ctx.lineTo(s / 2, s - 3);
        ctx.closePath();
        ctx.fillStyle = "#3b82f6";
        ctx.fill();
      },
    ],
    [
      "temp-trend-circle",
      (ctx, s) => {
        // Small filled circle (dot) — tan for stable
        ctx.beginPath();
        ctx.arc(s / 2, s / 2, s / 4, 0, Math.PI * 2);
        ctx.fillStyle = "rgb(170, 159, 59)";
        ctx.fill();
      },
    ],
  ];

  for (const [name, draw] of icons) {
    if (map.hasImage(name)) continue;

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    draw(ctx, size);

    const imageData = ctx.getImageData(0, 0, size, size);
    map.addImage(name, { width: size, height: size, data: new Uint8Array(imageData.data.buffer) });
  }
}

// Shared layout/paint helpers for the three trend symbol layers
const trendSymbolBase: Partial<LayerProps> = {
  type: "symbol" as const,
  source: "flowGaugeSource",
  "source-layer": "937c26bd5b033f074a6e",
};

export const trendRisingSymbolLayer: LayerProps = {
  ...trendSymbolBase,
  id: "trendRisingSymbol",
  layout: {
    "icon-image": "trend-arrow-up",
    "icon-allow-overlap": true,
    "icon-ignore-placement": true,
    "icon-size": [
      "interpolate",
      ["linear"],
      ["zoom"],
      4, 0.55,
      8, 0.85,
      12, 1.2,
    ],
    visibility: "none",
  },
  paint: {
    "icon-opacity": [
      "case",
      ["==", ["feature-state", "trend"], "rising"],
      1,
      0,
    ] as any,
  },
};

export const trendFallingSymbolLayer: LayerProps = {
  ...trendSymbolBase,
  id: "trendFallingSymbol",
  layout: {
    "icon-image": "trend-arrow-down",
    "icon-allow-overlap": true,
    "icon-ignore-placement": true,
    "icon-size": [
      "interpolate",
      ["linear"],
      ["zoom"],
      4, 0.55,
      8, 0.85,
      12, 1.2,
    ],
    visibility: "none",
  },
  paint: {
    "icon-opacity": [
      "case",
      ["==", ["feature-state", "trend"], "falling"],
      1,
      0,
    ] as any,
  },
};

export const trendStableSymbolLayer: LayerProps = {
  ...trendSymbolBase,
  id: "trendStableSymbol",
  layout: {
    "icon-image": "trend-circle",
    "icon-allow-overlap": true,
    "icon-ignore-placement": true,
    "icon-size": [
      "interpolate",
      ["linear"],
      ["zoom"],
      4, 0.55,
      8, 0.85,
      12, 1.2,
    ],
    visibility: "none",
  },
  paint: {
    "icon-opacity": [
      "case",
      ["==", ["feature-state", "trend"], "stable"],
      1,
      0,
    ] as any,
  },
};

// --- Water Temperature Trend Symbol Layers ---

export const waterTempTrendRisingSymbolLayer: LayerProps = {
  ...trendSymbolBase,
  id: "waterTempTrendRisingSymbol",
  layout: {
    "icon-image": "temp-trend-arrow-up",
    "icon-allow-overlap": true,
    "icon-ignore-placement": true,
    "icon-size": [
      "interpolate",
      ["linear"],
      ["zoom"],
      4, 0.55,
      8, 0.85,
      12, 1.2,
    ],
    visibility: "none",
  },
  paint: {
    "icon-opacity": [
      "case",
      ["==", ["feature-state", "water_temp_trend"], "rising"],
      1,
      0,
    ] as any,
  },
};

export const waterTempTrendFallingSymbolLayer: LayerProps = {
  ...trendSymbolBase,
  id: "waterTempTrendFallingSymbol",
  layout: {
    "icon-image": "temp-trend-arrow-down",
    "icon-allow-overlap": true,
    "icon-ignore-placement": true,
    "icon-size": [
      "interpolate",
      ["linear"],
      ["zoom"],
      4, 0.55,
      8, 0.85,
      12, 1.2,
    ],
    visibility: "none",
  },
  paint: {
    "icon-opacity": [
      "case",
      ["==", ["feature-state", "water_temp_trend"], "falling"],
      1,
      0,
    ] as any,
  },
};

export const waterTempTrendStableSymbolLayer: LayerProps = {
  ...trendSymbolBase,
  id: "waterTempTrendStableSymbol",
  layout: {
    "icon-image": "temp-trend-circle",
    "icon-allow-overlap": true,
    "icon-ignore-placement": true,
    "icon-size": [
      "interpolate",
      ["linear"],
      ["zoom"],
      4, 0.55,
      8, 0.85,
      12, 1.2,
    ],
    visibility: "none",
  },
  paint: {
    "icon-opacity": [
      "case",
      ["==", ["feature-state", "water_temp_trend"], "stable"],
      1,
      0,
    ] as any,
  },
};

// Highlight layer for selected gauge
export const flowGaugeHighlightLayer: LayerProps = {
  id: "flowGaugeHighlightLayer",
  type: "circle",
  source: "flowGaugeSource",
  "source-layer": "937c26bd5b033f074a6e",
  filter: ["==", ["get", "site_Id"], ""],
  paint: {
    "circle-radius": 20,
    "circle-color": "transparent",
    "circle-stroke-width": 3,
    "circle-stroke-color": "#fff",
    "circle-stroke-opacity": 1,
    "circle-blur": 0.15,
  },
};
