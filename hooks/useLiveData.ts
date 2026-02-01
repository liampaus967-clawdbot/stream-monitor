import { useState, useEffect, useCallback, useRef } from "react";
import type { MapRef } from "react-map-gl";

// S3 URL for live data
const S3_LIVE_DATA_URL =
  "https://fgp-flow-percentile-data-west-dev.s3.us-west-1.amazonaws.com/live_output/current_status.json";

// Refresh interval: 15 minutes
const REFRESH_INTERVAL = 15 * 60 * 1000;

export type TrendDirection = "rising" | "falling" | "stable" | "unknown" | null;

export interface SiteData {
  flow: number;
  gage_height?: number;
  water_temp?: number | null;
  percentile: number;
  flow_status: string;
  drought_status: string | null;
  flood_status: string | null;
  state?: string;
  trend: TrendDirection;
  trend_rate: number | null;
  hours_since_peak: number | null;
  water_temp_trend?: TrendDirection;
}

export interface LiveData {
  generated_at: string;
  site_count?: number;
  sites: Record<string, SiteData>;
}

interface UseLiveDataResult {
  liveData: LiveData | null;
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
}

export const useLiveData = (
  mapRef: React.RefObject<MapRef | null>,
  sourceId: string,
  sourceLayer: string
): UseLiveDataResult => {
  const [liveData, setLiveData] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Apply feature states to the map
  const applyFeatureStates = useCallback(
    (data: LiveData) => {
      if (!mapRef.current) return;

      const map = mapRef.current.getMap();

      // Check if source is loaded
      if (!map.getSource(sourceId)) {
        console.warn(`Source ${sourceId} not found`);
        return;
      }

      // Apply state to each site
      let successCount = 0;
      
      Object.entries(data.sites).forEach(([siteId, siteData]) => {
        // promoteId is working, so we can use site_Id value directly as the feature ID
        const idVariants = [siteId, String(siteId), Number(siteId)];
        
        for (const idVariant of idVariants) {
          try {
            map.setFeatureState(
              {
                source: sourceId,
                sourceLayer: sourceLayer,
                id: idVariant,
              },
              {
                percentile: siteData.percentile,
                flow: siteData.flow,
                gage_height: siteData.gage_height,
                water_temp: siteData.water_temp != null ? siteData.water_temp * 9 / 5 + 32 : null,
                flow_status: siteData.flow_status,
                drought_status: siteData.drought_status,
                flood_status: siteData.flood_status,
                trend: siteData.trend,
                trend_rate: siteData.trend_rate,
                hours_since_peak: siteData.hours_since_peak,
                water_temp_trend: siteData.water_temp_trend,
              }
            );
            successCount++;
            break; // Success, no need to try other variants
          } catch {
            // Try next variant
            continue;
          }
        }
      });

      console.log(`Applied feature states to ${successCount} of ${Object.keys(data.sites).length} sites`);
      
      // Force layer repaint
      try {
        const layerId = "flowGaugeLayer";
        const layer = map.getLayer(layerId);
        if (layer) {
          const currentColor = map.getPaintProperty(layerId, "circle-color");
          map.setPaintProperty(layerId, "circle-color", currentColor);
        }
      } catch (err) {
        console.warn("Could not trigger layer repaint:", err);
      }
    },
    [mapRef, sourceId, sourceLayer]
  );

  // Fetch live data from S3
  const fetchLiveData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Cache bust with timestamp
      const response = await fetch(`${S3_LIVE_DATA_URL}?t=${Date.now()}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: LiveData = await response.json();
      setLiveData(data);
      setLastUpdated(new Date());

      // Apply feature states to map
      applyFeatureStates(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch live data";
      setError(errorMessage);
      console.error("Error fetching live data:", err);
    } finally {
      setLoading(false);
    }
  }, [applyFeatureStates]);

  // Manual refresh function
  const refresh = useCallback(async () => {
    await fetchLiveData();
  }, [fetchLiveData]);

  // Initial fetch and set up auto-refresh
  useEffect(() => {
    // Only fetch if map is ready
    if (!mapRef.current) return;

    // Wait for source to be loaded before fetching
    const map = mapRef.current.getMap();

    const handleSourceData = (e: any) => {
      if (e.sourceId === sourceId && e.isSourceLoaded) {
        fetchLiveData();
        map.off("sourcedata", handleSourceData);
      }
    };

    // Check if source is already loaded
    if (map.getSource(sourceId) && map.isSourceLoaded(sourceId)) {
      fetchLiveData();
    } else {
      map.on("sourcedata", handleSourceData);
    }

    // Set up auto-refresh interval
    intervalRef.current = setInterval(fetchLiveData, REFRESH_INTERVAL);

    return () => {
      map.off("sourcedata", handleSourceData);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [mapRef, sourceId, fetchLiveData]);

  return {
    liveData,
    loading,
    error,
    lastUpdated,
    refresh,
  };
};
