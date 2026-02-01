import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  Map,
  NavigationControl,
  ScaleControl,
  Source,
  Layer,
  MapRef,
} from "react-map-gl";
import { flowGaugeSource } from "@/sources/source";
import {
  flowGaugeLayer,
  flowGaugeHighlightLayer,
  getFlowStatusColorExpression,
  getTrendColorExpression,
  getWaterTempColorExpression,
  getWaterTempTrendColorExpression,
  loadTrendIcons,
  trendRisingSymbolLayer,
  trendFallingSymbolLayer,
  trendStableSymbolLayer,
  waterTempTrendRisingSymbolLayer,
  waterTempTrendFallingSymbolLayer,
  waterTempTrendStableSymbolLayer,
} from "@/layers/layer";
import { useLiveData } from "@/hooks/useLiveData";
import Legend from "@/components/Legend";
import GaugePopup from "@/components/GaugePopup";
import StatusBar from "@/components/StatusBar";

import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

const MAP_STYLES = {
  SATELLITE: "mapbox://styles/mapbox/satellite-streets-v12",
  DARK: "mapbox://styles/mapbox/dark-v11",
} as const;

type MapStyle = (typeof MAP_STYLES)[keyof typeof MAP_STYLES];

export type ColorMode = "flow_status" | "trend" | "water_temp" | "water_temp_trend";

const SOURCE_ID = "flowGaugeSource";
const SOURCE_LAYER = "937c26bd5b033f074a6e";

const StreamMonitorApp: React.FC = () => {
  const mapRef = useRef<MapRef>(null);

  // Montana centered viewport
  const [viewport] = useState({
    latitude: 46.8797,
    longitude: -110.3626,
    zoom: 6,
    projection: "mercator",
  });

  const [mapStyle, setMapStyle] = useState<MapStyle>(MAP_STYLES.DARK);
  const [selectedFeature, setSelectedFeature] = useState<any>(null);
  const [colorMode, setColorMode] = useState<ColorMode>("flow_status");

  // Use the live data hook
  const { liveData, loading, error, lastUpdated, refresh } = useLiveData(
    mapRef,
    SOURCE_ID,
    SOURCE_LAYER
  );

  // Handle map click
  const handleClick = useCallback(
    (event: any) => {
      const features = event.target.queryRenderedFeatures(event.point, {
        layers: [flowGaugeLayer.id!],
      });

      if (features && features.length > 0) {
        const feature = features[0];
        setSelectedFeature(feature);
      } else {
        setSelectedFeature(null);
      }
    },
    []
  );

  // Get live data for selected feature
  const getSelectedSiteLiveData = useCallback(() => {
    if (!selectedFeature || !liveData) return null;

    const siteId = selectedFeature.properties?.site_id;
    if (!siteId) return null;

    return liveData.sites[siteId] || null;
  }, [selectedFeature, liveData]);

  // Toggle map style
  const toggleMapStyle = useCallback(() => {
    setMapStyle((prev) =>
      prev === MAP_STYLES.DARK ? MAP_STYLES.SATELLITE : MAP_STYLES.DARK
    );
  }, []);

  // Set specific color mode
  const setColorModeValue = useCallback((mode: ColorMode) => {
    setColorMode(mode);
  }, []);

  // Register trend icons when the map loads
  const handleMapLoad = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (map) {
      loadTrendIcons(map);
    }
  }, []);

  // Update layer paint when colorMode changes
  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map?.getLayer(flowGaugeLayer.id!)) return;

    let colorExpression;
    switch (colorMode) {
      case "trend":
        colorExpression = getTrendColorExpression();
        break;
      case "water_temp":
        colorExpression = getWaterTempColorExpression();
        break;
      case "water_temp_trend":
        colorExpression = getWaterTempTrendColorExpression();
        break;
      case "flow_status":
      default:
        colorExpression = getFlowStatusColorExpression();
        break;
    }

    map.setPaintProperty(flowGaugeLayer.id!, "circle-color", colorExpression);

    // Hide circle layer in trend modes (keep layer for click interactivity)
    const isSymbolMode = colorMode === "trend" || colorMode === "water_temp_trend";
    map.setPaintProperty(flowGaugeLayer.id!, "circle-opacity", isSymbolMode ? 0 : 0.9);
    map.setPaintProperty(flowGaugeLayer.id!, "circle-stroke-opacity", isSymbolMode ? 0 : 1);

    // Toggle flow trend symbol layer visibility
    const flowTrendVisible = colorMode === "trend" ? "visible" : "none";
    for (const id of [trendRisingSymbolLayer.id!, trendFallingSymbolLayer.id!, trendStableSymbolLayer.id!]) {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, "visibility", flowTrendVisible);
      }
    }

    // Toggle water temp trend symbol layer visibility
    const tempTrendVisible = colorMode === "water_temp_trend" ? "visible" : "none";
    for (const id of [waterTempTrendRisingSymbolLayer.id!, waterTempTrendFallingSymbolLayer.id!, waterTempTrendStableSymbolLayer.id!]) {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, "visibility", tempTrendVisible);
      }
    }
  }, [colorMode]);

  return (
    <div style={{ width: "100%", height: "100vh", position: "relative" }}>
      <Map
        ref={mapRef}
        initialViewState={viewport}
        style={{ width: "100%", height: "100vh" }}
        mapStyle={mapStyle}
        mapboxAccessToken={MAPBOX_TOKEN}
        onLoad={handleMapLoad}
        onClick={handleClick}
        interactiveLayerIds={[flowGaugeLayer.id!]}
      >
        <NavigationControl position="top-right" />
        <ScaleControl
          maxWidth={100}
          unit="imperial"
          position="bottom-right"
          style={{ marginRight: "10px", marginBottom: "10px" }}
        />

        {/* Flow Gauge Source and Layers */}
        <Source {...flowGaugeSource}>
          <Layer {...flowGaugeLayer} />
          {selectedFeature && (
            <Layer
              {...flowGaugeHighlightLayer}
              filter={[
                "==",
                ["get", "site_id"],
                selectedFeature.properties?.site_id || "",
              ]}
            />
          )}

          {/* Trend direction symbol layers (shown only in trend mode) */}
          <Layer {...trendRisingSymbolLayer} />
          <Layer {...trendFallingSymbolLayer} />
          <Layer {...trendStableSymbolLayer} />

          {/* Water temp trend symbol layers (shown only in water_temp_trend mode) */}
          <Layer {...waterTempTrendRisingSymbolLayer} />
          <Layer {...waterTempTrendFallingSymbolLayer} />
          <Layer {...waterTempTrendStableSymbolLayer} />
        </Source>
      </Map>

      {/* Status Bar */}
      <StatusBar
        lastUpdated={lastUpdated}
        loading={loading}
        error={error}
        siteCount={liveData ? Object.keys(liveData.sites).length : 0}
        onRefresh={refresh}
      />

      {/* Legend */}
      <Legend
        showDrought={true}
        showFlood={true}
        colorMode={colorMode}
        onColorModeChange={setColorModeValue}
      />

      {/* Selected Gauge Popup */}
      {selectedFeature && (
        <GaugePopup
          feature={selectedFeature}
          liveData={getSelectedSiteLiveData()}
          onClose={() => setSelectedFeature(null)}
        />
      )}

      {/* Map Style Toggle Button */}
      <button
        onClick={toggleMapStyle}
        style={{
          position: "absolute",
          top: 10,
          right: 60,
          padding: "8px 12px",
          backgroundColor: "rgba(255,255,255,0.95)",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
          boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
          fontSize: "12px",
          fontWeight: 600,
          zIndex: 10,
        }}
      >
        {mapStyle === MAP_STYLES.DARK ? "Satellite" : "Dark"}
      </button>
    </div>
  );
};

export default StreamMonitorApp;
