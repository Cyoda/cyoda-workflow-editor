/**
 * Host-supplied state overlays and selection reporting (issue #77). These run
 * against the real canvas: the click and keyboard paths go through React Flow.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { parseImportPayload, type WorkflowEditorDocument } from "@cyoda/workflow-core";
import {
  WorkflowEditor,
  type EditorMode,
  type StateOverlays,
  type WorkflowEditorProps,
} from "../src/index.js";

function workflow(name: string) {
  return {
    version: "1.3",
    name,
    initialState: "start",
    active: true,
    states: {
      start: { transitions: [{ name: "go", next: "end", manual: false, disabled: false }] },
      end: { transitions: [] },
    },
  };
}

function fixtureDoc(): WorkflowEditorDocument {
  const result = parseImportPayload(
    JSON.stringify({ importMode: "MERGE", workflows: [workflow("wf"), workflow("other")] }),
  );
  if (!result.document) throw new Error("fixture parse failed");
  return result.document;
}

function stateId(doc: WorkflowEditorDocument, wf: string, code: string): string {
  const hit = Object.entries(doc.meta.ids.states).find(
    ([, ptr]) => ptr.workflow === wf && ptr.state === code,
  );
  if (!hit) throw new Error(`no state ${wf}/${code}`);
  return hit[0];
}

function transitionId(doc: WorkflowEditorDocument, wf: string): string {
  const hit = Object.entries(doc.meta.ids.transitions).find(([, ptr]) => ptr.workflow === wf);
  if (!hit) throw new Error(`no transition in ${wf}`);
  return hit[0];
}

async function renderEditor(props: Partial<WorkflowEditorProps> = {}) {
  const doc = props.document ?? fixtureDoc();
  const element = (extra: Partial<WorkflowEditorProps> = {}) => (
    <WorkflowEditor document={doc} localStorageKey={null} {...props} {...extra} />
  );
  const view = render(element());
  await screen.findByTestId("rf-state-start");
  return {
    doc,
    update: (extra: Partial<WorkflowEditorProps>) => view.rerender(element(extra)),
  };
}

/** The focusable React Flow wrapper around a state node. */
function nodeWrapper(code: string): HTMLElement {
  const wrapper = screen.getByTestId(`rf-state-${code}`).closest<HTMLElement>(".react-flow__node");
  if (!wrapper) throw new Error(`no node wrapper for ${code}`);
  return wrapper;
}

const ALL_MODES: EditorMode[] = ["viewer", "inspect", "editor"];
const LOCKED_MODES: EditorMode[] = ["viewer", "inspect"];

// jsdom measures every element as 0x0, and React Flow draws no edges between
// unmeasured nodes.
beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(144);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(72);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("stateOverlays", () => {
  const overlays: StateOverlays = {
    wf: {
      start: { label: "640", labelDescription: "640 entities" },
      end: { marked: true, markedLabel: "Current state" },
    },
  };

  it.each(ALL_MODES)("shows the label and the mark in %s mode", async (mode) => {
    await renderEditor({ mode, stateOverlays: overlays });
    expect(screen.getByTestId("rf-state-start-label").textContent).toBe("640");
    expect(screen.getByTestId("rf-state-end-mark").querySelector("svg")).not.toBeNull();
    expect(screen.queryByTestId("rf-state-start-mark")).toBeNull();
    expect(screen.queryByTestId("rf-state-end-label")).toBeNull();
  });

  it("puts the descriptions in the accessible name of the focusable node", async () => {
    await renderEditor({ mode: "viewer", stateOverlays: overlays });
    const canvas = within(screen.getByTestId("workflow-canvas"));
    expect(canvas.getByRole("button", { name: "INITIAL state: start, 640 entities" })).toBe(
      nodeWrapper("start"),
    );
    expect(canvas.getByRole("button", { name: "TERMINAL state: end, Current state" })).toBe(
      nodeWrapper("end"),
    );
  });

  it("uses the descriptions as tooltips", async () => {
    await renderEditor({ stateOverlays: overlays });
    expect(screen.getByTestId("rf-state-start-label").title).toBe("640 entities");
    expect(screen.getByTestId("rf-state-end-mark").title).toBe("Current state");
  });

  it("falls back to the label text and a default mark name", async () => {
    await renderEditor({ stateOverlays: { wf: { start: { label: "12", marked: true } } } });
    expect(screen.getByTestId("rf-state-start").getAttribute("aria-label")).toBe(
      "INITIAL state: start, Marked, 12",
    );
  });

  it("applies overlays only to the workflow they are keyed by", async () => {
    await renderEditor({ stateOverlays: { other: { start: { label: "9" } } } });
    expect(screen.queryByTestId("rf-state-start-label")).toBeNull();
  });

  it("ignores states and workflows the document does not contain", async () => {
    await renderEditor({
      stateOverlays: { wf: { gone: { label: "1", marked: true } }, nowhere: { start: { label: "2" } } },
    });
    expect(screen.queryByTestId("rf-state-gone")).toBeNull();
    expect(screen.queryByTestId("rf-state-start-label")).toBeNull();
  });

  it("follows labels that appear, change and go away after mount", async () => {
    const { update } = await renderEditor({ mode: "viewer" });
    expect(screen.queryByTestId("rf-state-start-label")).toBeNull();
    update({ stateOverlays: { wf: { start: { label: "1" } } } });
    expect(screen.getByTestId("rf-state-start-label").textContent).toBe("1");
    update({ stateOverlays: { wf: { start: { label: "2" } } } });
    expect(screen.getByTestId("rf-state-start-label").textContent).toBe("2");
    update({ stateOverlays: undefined });
    expect(screen.queryByTestId("rf-state-start-label")).toBeNull();
  });

  it("keeps node size, positions, viewport and selection when overlays change", async () => {
    const onSelectionChange = vi.fn();
    const { update } = await renderEditor({ mode: "inspect", onSelectionChange });
    fireEvent.click(nodeWrapper("start"));
    await waitFor(() => expect(nodeWrapper("start").className).toContain("selected"));
    const viewport = document.querySelector<HTMLElement>(".react-flow__viewport")!;
    const snapshot = () => ({
      start: nodeWrapper("start").style.cssText,
      end: nodeWrapper("end").style.cssText,
      width: screen.getByTestId("rf-state-start").style.width,
      height: screen.getByTestId("rf-state-start").style.height,
      viewport: viewport.style.transform,
      selected: nodeWrapper("start").className.includes("selected"),
    });
    const before = snapshot();
    onSelectionChange.mockClear();

    update({ stateOverlays: { wf: { start: { label: "1,234,567", marked: true } } } });
    // Give a (wrongly) triggered re-layout time to land.
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(screen.getByTestId("rf-state-start-label").textContent).toBe("1,234,567");
    expect(snapshot()).toEqual(before);
    expect(onSelectionChange).not.toHaveBeenCalled();
  });
});

describe("onSelectionChange", () => {
  it("is not called on mount", async () => {
    const onSelectionChange = vi.fn();
    await renderEditor({ onSelectionChange });
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  describe.each(LOCKED_MODES)("in %s mode", (mode) => {
    it("reports a clicked state", async () => {
      const onSelectionChange = vi.fn();
      const { doc } = await renderEditor({ mode, onSelectionChange });
      fireEvent.click(nodeWrapper("start"));
      expect(onSelectionChange.mock.calls).toEqual([
        [{ kind: "state", workflow: "wf", stateCode: "start", nodeId: stateId(doc, "wf", "start") }],
      ]);
    });

    it.each(["Enter", " "])("reports the same selection for the %j key", async (key) => {
      const onSelectionChange = vi.fn();
      const { doc } = await renderEditor({ mode, onSelectionChange });
      fireEvent.keyDown(nodeWrapper("start"), { key });
      expect(onSelectionChange.mock.calls).toEqual([
        [{ kind: "state", workflow: "wf", stateCode: "start", nodeId: stateId(doc, "wf", "start") }],
      ]);
      expect(nodeWrapper("start").className).toContain("selected");
    });

    it("reports a transition selected by click and by keyboard", async () => {
      const onSelectionChange = vi.fn();
      const { doc } = await renderEditor({ mode, onSelectionChange });
      const uuid = transitionId(doc, "wf");
      const edge = await screen.findByTestId(`rf__edge-${uuid}`);
      const expected = { kind: "transition", transitionUuid: uuid };
      fireEvent.click(edge);
      expect(onSelectionChange).toHaveBeenLastCalledWith(expected);
      fireEvent.keyDown(edge, { key: "Escape" });
      expect(onSelectionChange).toHaveBeenLastCalledWith(null);
      fireEvent.keyDown(edge, { key: "Enter" });
      expect(onSelectionChange).toHaveBeenLastCalledWith(expected);
    });
  });

  it("names transitions by transition and state, not by internal id", async () => {
    const { doc, update } = await renderEditor({ mode: "viewer" });
    const edge = await screen.findByTestId(`rf__edge-${transitionId(doc, "wf")}`);
    expect(edge.getAttribute("aria-label")).toBe("Transition go, from start to end");
    update({ messages: { canvas: { transitionName: "Übergang {name}: {from} → {to}" } } });
    expect(edge.getAttribute("aria-label")).toBe("Übergang go: start → end");
  });

  it("reports the workflow for a pane click, and null once cleared", async () => {
    const onSelectionChange = vi.fn();
    await renderEditor({ mode: "viewer", onSelectionChange });
    fireEvent.click(document.querySelector(".react-flow__pane")!);
    expect(onSelectionChange).toHaveBeenLastCalledWith({ kind: "workflow", workflow: "wf" });
    fireEvent.keyDown(screen.getByTestId("workflow-editor"), { key: "Escape" });
    expect(onSelectionChange).toHaveBeenLastCalledWith(null);
  });

  it("reports a second click on the selected state again", async () => {
    const onSelectionChange = vi.fn();
    await renderEditor({ mode: "viewer", onSelectionChange });
    fireEvent.click(nodeWrapper("start"));
    fireEvent.click(nodeWrapper("start"));
    expect(onSelectionChange).toHaveBeenCalledTimes(2);
  });

  it("does not repeat the selection when the host passes a new callback", async () => {
    const { update } = await renderEditor({ mode: "viewer", onSelectionChange: vi.fn() });
    fireEvent.click(nodeWrapper("start"));
    const next = vi.fn();
    update({ onSelectionChange: next });
    expect(next).not.toHaveBeenCalled();
    fireEvent.click(nodeWrapper("end"));
    expect(next).toHaveBeenCalledTimes(1);
  });

  it("leaves modified and non-selection keys alone", async () => {
    const onSelectionChange = vi.fn();
    await renderEditor({ mode: "viewer", onSelectionChange });
    fireEvent.keyDown(nodeWrapper("start"), { key: "Enter", ctrlKey: true });
    fireEvent.keyDown(nodeWrapper("start"), { key: "ArrowDown" });
    expect(onSelectionChange).not.toHaveBeenCalled();
  });
});
