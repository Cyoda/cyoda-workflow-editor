import { themePalette } from "../theme/theme.js";
import { geometry, workflowPalette } from "../theme/tokens.js";
import { laneKeys, markerId } from "./EdgePath.js";

/**
 * Shared SVG `<defs>` — arrowhead markers (one per lane) and the two
 * drop-shadow filters used by nodes and label chips.
 */
export function Defs({ markerPrefix }: { markerPrefix?: string }) {
  const size = geometry.edge.arrowheadSize;
  // Sharper 2:1 triangle: width (tip-to-base) = 2*size, base thickness = size,
  // so the base runs vertically from (0, size/2) to (0, 3*size/2) and the tip
  // sits at (2*size, size). refX is pushed close to the tip so the arrow kisses
  // the node edge, not floats away from it.
  return (
    <defs>
      {laneKeys.map((lane) => (
        <marker
          key={lane}
          id={markerId(lane, markerPrefix)}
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
      <filter id="wf-node-shadow" x="-10%" y="-10%" width="120%" height="140%">
        <feDropShadow
          dx={0}
          dy={2}
          stdDeviation={2}
          floodColor={workflowPalette.neutrals.slate900}
          floodOpacity={0.08}
        />
      </filter>
      <filter
        id="wf-node-shadow-strong"
        x="-10%"
        y="-10%"
        width="120%"
        height="140%"
      >
        <feDropShadow
          dx={0}
          dy={3}
          stdDeviation={3}
          floodColor={workflowPalette.neutrals.slate900}
          floodOpacity={0.18}
        />
      </filter>
      <filter id="wf-label-shadow" x="-10%" y="-10%" width="120%" height="140%">
        <feDropShadow
          dx={0}
          dy={1}
          stdDeviation={1.2}
          floodColor={workflowPalette.neutrals.slate900}
          floodOpacity={geometry.labelPill.shadowOpacity}
        />
      </filter>
    </defs>
  );
}
