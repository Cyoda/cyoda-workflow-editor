/**
 * The editor paints light surfaces, so it must not take its text colours from
 * a dark host. jsdom resolves inherited `color`, and React writes both
 * properties inline. The browser smoke suite measures the real contrast.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { parseImportPayload, type WorkflowEditorDocument } from "@cyoda/workflow-core";
import { ConflictBanner, SaveConfirmModal, WorkflowEditor } from "../src/index.js";
import { TextField } from "../src/inspector/fields.js";
import { VersionBadge } from "../src/toolbar/VersionBadge.js";
import { colors } from "../src/style/tokens.js";

afterEach(cleanup);

const noop = () => {};

function fixtureDoc(): WorkflowEditorDocument {
  const { document } = parseImportPayload(
    JSON.stringify({
      importMode: "MERGE",
      workflows: [
        { version: "1.3", name: "wf", initialState: "start", active: true, states: { start: { transitions: [] } } },
      ],
    }),
  );
  if (!document) throw new Error("fixture parse failed");
  return document;
}

function expectOwnColours(el: HTMLElement) {
  expect(el.style.color).not.toBe("");
  expect(el.style.color).not.toBe("inherit");
  expect(el.style.colorScheme).toBe("light");
}

describe("inside a dark host", () => {
  it("the editor sets its own text colour and colour scheme", () => {
    render(<WorkflowEditor document={fixtureDoc()} localStorageKey={null} />);
    expectOwnColours(screen.getByTestId("workflow-editor"));
  });

  it("so do the parts that render outside the editor's root", () => {
    render(
      <SaveConfirmModal
        document={fixtureDoc()}
        mode="MERGE"
        requiresExplicitConfirm={false}
        warningCount={0}
        onConfirm={noop}
        onCancel={noop}
      />,
    );
    // The dialog inherits from its backdrop, which is the themed root.
    expectOwnColours(screen.getByTestId("modal-backdrop"));
    render(<ConflictBanner onReload={noop} onForceOverwrite={noop} />);
    expectOwnColours(screen.getByTestId("conflict-banner"));
    render(<VersionBadge version="v0.8" supportedVersions={["0.7", "0.8"]} />);
    fireEvent.click(screen.getByTestId("version-badge"));
    expectOwnColours(screen.getByTestId("version-dropdown"));
  });

  it("inspector inputs do not inherit their text colour", () => {
    render(
      <div style={{ color: "white" }}>
        <TextField label="Name" value="open" onCommit={noop} testId="field" />
      </div>,
    );
    const probe = window.document.createElement("i");
    probe.style.color = colors.text;
    expect(screen.getByTestId("field").style.color).toBe(probe.style.color);
  });
});
