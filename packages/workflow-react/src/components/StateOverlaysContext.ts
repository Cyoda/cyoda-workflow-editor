import { createContext } from "react";

/** Runtime facts the host shows on one state. Never part of the workflow definition. */
export interface StateOverlay {
  /** Short text shown on the node, for example `"640"`. An empty string shows nothing. */
  label?: string;
  /**
   * What `label` means, for example `"640 entities"`. Used as the label's
   * tooltip and in the node's accessible name. Defaults to `label`.
   */
  labelDescription?: string;
  /** Draws the node as marked: an outline and a pin icon. */
  marked?: boolean;
  /**
   * What the mark means, for example `"Current state"`. Used as the mark's
   * tooltip and in the node's accessible name. Defaults to the
   * `canvas.markedState` message.
   */
  markedLabel?: string;
}

/** Overlays keyed by workflow name, then by state code. */
export type StateOverlays = Readonly<
  Record<string, Readonly<Record<string, StateOverlay | undefined>> | undefined>
>;

/**
 * Carries the overlays straight to the state nodes. They deliberately bypass
 * the React Flow node objects: rebuilding those re-measures every node, and
 * hosts update counts on a timer.
 */
export const StateOverlaysContext = createContext<StateOverlays | undefined>(undefined);
