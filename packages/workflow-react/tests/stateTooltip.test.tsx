/** Hovering a state shows its display name and description, in the editor and the viewer. */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { parseImportPayload } from "@cyoda/workflow-core";
import { WorkflowViewer } from "@cyoda/workflow-viewer";
import { WorkflowEditor, type EditorMode } from "../src/index.js";

afterEach(cleanup);

function fixtureDoc() {
  const { document } = parseImportPayload(
    JSON.stringify({
      importMode: "MERGE",
      workflows: [
        {
          version: "1.3",
          name: "wf",
          initialState: "start",
          active: true,
          states: {
            start: {
              annotations: { displayName: "Received", description: "Waiting for a check" },
              transitions: [{ name: "go", next: "end", manual: false, disabled: false }],
            },
            end: { annotations: { owner: "ops" }, transitions: [] },
          },
        },
      ],
    }),
  );
  if (!document) throw new Error("fixture parse failed");
  return document;
}

function expectTooltip(start: HTMLElement, end: HTMLElement) {
  fireEvent.mouseMove(start, { clientX: 10, clientY: 10 });
  const tooltip = screen.getByRole("tooltip");
  expect(tooltip.textContent).toContain("Received");
  expect(tooltip.textContent).toContain("Waiting for a check");

  // Dragging hides it, and so does leaving.
  fireEvent.mouseMove(start, { clientX: 12, clientY: 10, buttons: 1 });
  expect(screen.queryByRole("tooltip")).toBeNull();
  fireEvent.mouseMove(start, { clientX: 10, clientY: 10 });
  fireEvent.mouseLeave(start);
  expect(screen.queryByRole("tooltip")).toBeNull();

  // Nothing to say: other annotation keys do not make a tooltip.
  fireEvent.mouseMove(end, { clientX: 10, clientY: 10 });
  expect(screen.queryByRole("tooltip")).toBeNull();
}

describe("state tooltip", () => {
  it.each<EditorMode>(["viewer", "inspect", "editor"])("shows in the editor's %s mode", async (mode) => {
    render(<WorkflowEditor document={fixtureDoc()} mode={mode} localStorageKey={null} />);
    const start = await screen.findByTestId("rf-state-start");
    expectTooltip(start, screen.getByTestId("rf-state-end"));

    // A press may start a drag, whose mouse moves never reach the state.
    fireEvent.mouseMove(start, { clientX: 10, clientY: 10 });
    fireEvent.pointerDown(start);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows in WorkflowViewer", () => {
    render(<WorkflowViewer document={fixtureDoc()} />);
    expectTooltip(screen.getByTestId("state-node-start"), screen.getByTestId("state-node-end"));
  });
});
