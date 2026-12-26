import { createContext } from "react";
import { geometry, themePalette, type LaneKey } from "@cyoda/workflow-viewer/theme";

/**
 * React-Flow renders edges inside its own root SVG, so we can't reuse the
 * viewer's `<Defs />` directly. This component injects an out-of-flow `<svg>`
 * sitting on top of the canvas that only declares arrow markers, with the
 * same geometry as the viewer.
 */
export function ArrowMarkers({ prefix }: { prefix: string }) {
  const size = geometry.edge.arrowheadSize;
  return (
    <svg
      width={0}
      height={0}
      style={{ position: "absolute", pointerEvents: "none" }}
      aria-hidden
    >
      <defs>
        {lanes.map((lane) => (
          <marker
            key={lane}
            id={arrowMarkerId(prefix, lane)}
            viewBox={`0 0 ${size * 2} ${size * 2}`}
            refX={size * 1.85}
            refY={size}
            markerWidth={size}
            markerHeight={size}
            orient="auto-start-reverse"
          >
            <path
              d={`M 0 ${size / 2} L ${size * 2} ${size} L 0 ${size * 1.5} z`}
              fill={themePalette.edge[lane]}
            />
          </marker>
        ))}
      </defs>
    </svg>
  );
}

const lanes = (Object.keys(themePalette.edge) as Array<keyof typeof themePalette.edge>).filter(
  (key): key is LaneKey => key !== "arrowhead",
);

/**
 * Marker ids are global to the page, and a marker takes its colour from the
 * theme of the editor that defines it, so each canvas has its own prefix.
 */
export const MarkerPrefixContext = createContext("wf");

export function arrowMarkerId(prefix: string, lane: LaneKey): string {
  return `${prefix}-arrow-${lane}`;
}
