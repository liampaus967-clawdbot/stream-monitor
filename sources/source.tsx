// Use any type for SourceProps to support custom Mapbox properties
type SourceProps = any;

export const flowGaugeSource: SourceProps = {
  id: "flowGaugeSource",
  type: "vector",
  url: "mapbox://onwaterllc.fow3jvb7pd0i",
  promoteId: { "937c26bd5b033f074a6e": "site_id" }, // Use site_id as the feature ID for setFeatureState
};
