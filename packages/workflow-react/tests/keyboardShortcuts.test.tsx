import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { parseImportPayload, type WorkflowEditorDocument } from "@cyoda/workflow-core";
import { WorkflowEditor } from "../src/index.js";
import type { CanvasProps } from "../src/components/Canvas.js";

let latestCanvasProps: CanvasProps | undefined;
let currentDoc: WorkflowEditorDocument | undefined;

vi.mock("../src/components/Canvas.js", () => ({
  Canvas: (props: CanvasProps) => {
    latestCanvasProps = props;
    return (
      <div data-testid="mock-canvas">
        <button
          type="button"
          data-testid="select-transition"
          onClick={() => {
            if (!currentDoc) throw new Error("No current document");
            const transitionUuid = transitionId(currentDoc, "wf", "start");
            latestCanvasProps?.onSelectionChange({
              kind: "transition",
              transitionUuid,
            });
          }}
        >
          select transition
        </button>
      </div>
    );
  },
}));

function fixtureDoc(): WorkflowEditorDocument {
  const result = parseImportPayload(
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
              transitions: [{ name: "to_active", next: "active", manual: false, disabled: false }],
            },
            active: { transitions: [] },
          },
        },
      ],
    }),
  );
  if (!result.document) throw new Error("fixture failed");
  return result.document;
}

function transitionId(
  doc: WorkflowEditorDocument,
  workflow: string,
  stateCode: string,
): string {
  const entry = Object.entries(doc.meta.ids.transitions).find(
    ([, ptr]) => ptr.workflow === workflow && ptr.state === stateCode,
  );
  if (!entry) throw new Error(`Missing transition id for ${workflow}:${stateCode}`);
  return entry[0];
}

afterEach(() => {
  latestCanvasProps = undefined;
  currentDoc = undefined;
  cleanup();
});

describe("keyboard shortcuts", () => {
  it("does not open Add State when typing 'a' in the transition name input", () => {
    const document = fixtureDoc();
    currentDoc = document;
    render(<WorkflowEditor document={document} mode="editor" />);

    fireEvent.click(screen.getByTestId("select-transition"));

    const nameInput = screen.getByTestId("inspector-transition-name");
    nameInput.focus();
    fireEvent.keyDown(nameInput, { key: "a", code: "KeyA" });

    expect(screen.queryByTestId("add-state-name-input")).toBeNull();
  });

  it("clears selection with Escape", () => {
    const document = fixtureDoc();
    currentDoc = document;
    render(<WorkflowEditor document={document} mode="editor" />);

    fireEvent.click(screen.getByTestId("select-transition"));
    expect(screen.getByTestId("inspector-transition-name")).toBeTruthy();

    fireEvent.keyDown(screen.getByTestId("workflow-editor"), { key: "Escape", code: "Escape" });

    expect(screen.queryByTestId("inspector")).toBeNull();
  });
});

describe("shortcuts while a modal dialog is open (#32)", () => {
  function renderWithSelectedTransition(wrap: (editor: ReactElement) => ReactElement = (e) => e) {
    const document = fixtureDoc();
    currentDoc = document;
    let latest = document;
    render(
      wrap(
        <WorkflowEditor
          document={document}
          mode="editor"
          localStorageKey={null}
          onChange={(doc) => {
            latest = doc;
          }}
        />,
      ),
    );
    fireEvent.click(screen.getByTestId("select-transition"));
    return {
      transitions: () => latest.session.workflows[0]!.states.start!.transitions.length,
    };
  }

  it.each(["Delete", "Backspace"])(
    "%s on a button in the processor modal keeps the selected transition",
    (key) => {
      const { transitions } = renderWithSelectedTransition();
      fireEvent.click(screen.getByTestId("inspector-add-processor"));
      const button = within(screen.getByTestId("processor-editor-modal")).getByRole("button", {
        name: "Cancel",
      });
      button.focus();
      fireEvent.keyDown(button, { key });
      expect(transitions()).toBe(1);
      expect(screen.getByTestId("processor-editor-modal")).toBeTruthy();
    },
  );

  it("Backspace on a modal button does not reach the browser, which may navigate back", () => {
    renderWithSelectedTransition();
    fireEvent.click(screen.getByTestId("inspector-add-processor"));
    const modal = within(screen.getByTestId("processor-editor-modal"));
    // fireEvent returns false when the default action was prevented.
    expect(fireEvent.keyDown(modal.getByRole("button", { name: "Cancel" }), { key: "Backspace" })).toBe(false);
    // Focus falls to the body after a click on the modal's empty space.
    expect(fireEvent.keyDown(document.body, { key: "Backspace" })).toBe(false);
    // Text fields keep their Backspace.
    expect(fireEvent.keyDown(modal.getAllByRole("textbox")[0]!, { key: "Backspace" })).toBe(true);
  });

  it("does not open Add State from a button in the processor modal", () => {
    renderWithSelectedTransition();
    fireEvent.click(screen.getByTestId("inspector-add-processor"));
    const button = within(screen.getByTestId("processor-editor-modal")).getByRole("button", {
      name: "Cancel",
    });
    fireEvent.keyDown(button, { key: "a" });
    expect(screen.queryByTestId("add-state-name-input")).toBeNull();
  });

  it("Delete works again once the modal is closed", () => {
    const { transitions } = renderWithSelectedTransition();
    fireEvent.click(screen.getByTestId("inspector-add-processor"));
    fireEvent.click(
      within(screen.getByTestId("processor-editor-modal")).getByRole("button", { name: "Cancel" }),
    );
    fireEvent.keyDown(screen.getByTestId("workflow-editor"), { key: "Delete" });
    expect(transitions()).toBe(0);
  });

  it("a host's own modal beside the editor also blocks Delete", () => {
    const { transitions } = renderWithSelectedTransition((editor) => (
      <>
        {editor}
        <div role="dialog" aria-modal="true">
          <button type="button">host button</button>
        </div>
      </>
    ));
    fireEvent.keyDown(screen.getByText("host button"), { key: "Delete" });
    expect(transitions()).toBe(1);
  });

  it("Delete works when the host embeds the editor inside a modal", () => {
    const { transitions } = renderWithSelectedTransition((editor) => (
      <div role="dialog" aria-modal="true">
        {editor}
      </div>
    ));
    fireEvent.keyDown(screen.getByTestId("workflow-editor"), { key: "Delete" });
    expect(transitions()).toBe(0);
  });

  it("ignores a closed host modal that stays mounted", () => {
    const { transitions } = renderWithSelectedTransition((editor) => (
      <>
        {editor}
        <div aria-hidden="true">
          <div role="dialog" aria-modal="true" />
        </div>
      </>
    ));
    fireEvent.keyDown(screen.getByTestId("workflow-editor"), { key: "Delete" });
    expect(transitions()).toBe(0);
  });
});
