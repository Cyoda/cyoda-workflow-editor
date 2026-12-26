import { expect, test, type Page } from "@playwright/test";

/** Text and form controls below WCAG AA. Disabled controls are exempt. */
const lowContrast = (page: Page) =>
  page.evaluate(() => {
    type Rgba = [number, number, number, number];
    const rgba = (css: string): Rgba => {
      const [r, g, b, a = 1] = css.match(/[\d.]+/g)!.map(Number);
      return [r!, g!, b!, a];
    };
    const over = (top: Rgba, under: Rgba): Rgba => [
      top[0] * top[3] + under[0] * (1 - top[3]),
      top[1] * top[3] + under[1] * (1 - top[3]),
      top[2] * top[3] + under[2] * (1 - top[3]),
      1,
    ];
    const luminance = (colour: Rgba) => {
      const [r, g, b] = colour.slice(0, 3).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const backdrop = (start: Element) => {
      const layers: Rgba[] = [];
      for (let el: Element | null = start; el; el = el.parentElement) {
        const colour = rgba(getComputedStyle(el).backgroundColor);
        if (colour[3] > 0) layers.push(colour);
        if (colour[3] === 1) break;
      }
      return layers.reduceRight<Rgba>((under, top) => over(top, under), [255, 255, 255, 1]);
    };
    const found: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>("[data-cyoda-wf] *")) {
      if (el.closest("svg, style, .monaco-editor, .react-flow__attribution, :disabled")) continue;
      if (el.getClientRects().length === 0) continue;
      const hasText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      if (!hasText && !el.matches('input:not([type="checkbox"], [type="radio"]), textarea, select')) continue;
      const behind = backdrop(el);
      const a = luminance(over(rgba(getComputedStyle(el).color), behind));
      const b = luminance(behind);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (ratio < 4.5) {
        found.push(`${ratio.toFixed(2)} ${el.dataset.testid ?? el.tagName} "${el.textContent!.slice(0, 30)}"`);
      }
    }
    return found;
  });

for (const theme of ["light", "dark"]) {
  test(`text meets WCAG AA in the ${theme} theme`, async ({ page }) => {
    await page.goto(`/save-flow?theme=${theme}`);
    await page.locator(".react-flow__node").nth(1).click();
    await expect(page.getByTestId("inspector-state-name")).toBeVisible();
    expect(await lowContrast(page)).toEqual([]);
    await page.getByTestId("inspector-state-delete").click();
    await expect(page.getByTestId("modal-frame")).toBeVisible();
    expect(await lowContrast(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await page.getByTestId("toolbar-warnings").click();
    await expect(page.getByTestId("issues-drawer-item-0")).toBeVisible();
    expect(await lowContrast(page)).toEqual([]);

    await page.goto(`/criteria?theme=${theme}`);
    await page.locator('[data-testid^="rf-edge-label-"]').first().dispatchEvent("click");
    await page.getByTestId("inspector-add-processor").click();
    await expect(page.getByTestId("processor-editor-modal")).toBeVisible();
    expect(await lowContrast(page)).toEqual([]);
  });
}

test("switching the theme keeps the viewport, the layout and the selection", async ({ page }) => {
  await page.goto("/editor");
  const editor = page.getByTestId("workflow-editor");
  const nodes = page.locator(".react-flow__node");
  await expect(nodes.first()).toBeVisible();
  await page.locator("select.control-select").filter({ hasText: "split graph" }).selectOption("split");
  await expect(page.locator(".monaco-editor .view-line").first()).toBeVisible();
  await nodes.nth(1).click();
  await expect(page.getByTestId("inspector-state-name")).toBeVisible();

  const snapshot = () =>
    page.evaluate(() => ({
      viewport: document.querySelector<HTMLElement>(".react-flow__viewport")!.style.transform,
      nodes: [...document.querySelectorAll<HTMLElement>(".react-flow__node")].map((n) => n.style.transform),
    }));
  const background = (selector: string) =>
    page.locator(selector).first().evaluate((el) => getComputedStyle(el).backgroundColor);
  let before = await snapshot();
  await expect
    .poll(async () => {
      const last = JSON.stringify(before);
      before = await snapshot();
      return JSON.stringify(before) === last;
    }, { intervals: [300] })
    .toBe(true);
  const selected = await page.getByTestId("editor-selection").textContent();
  expect(selected).toMatch(/^state /);

  await page.getByTestId("editor-theme-select").selectOption("dark");
  await expect(editor).toHaveCSS("color-scheme", "dark");
  await expect.poll(() => background(".monaco-editor")).toBe("rgb(30, 38, 49)");
  expect(await background('[data-testid="workflow-canvas"]')).toBe("rgb(17, 24, 32)");
  expect(await snapshot()).toEqual(before);
  await expect(page.getByTestId("editor-selection")).toHaveText(selected!);
  await expect(page.getByTestId("inspector-state-name")).toBeVisible();

  await page.getByTestId("editor-theme-select").selectOption("light");
  // The background of Monaco's own "vs" theme.
  await expect.poll(() => background(".monaco-editor")).toBe("rgb(255, 255, 254)");
  expect(await snapshot()).toEqual(before);
});

test("a state shows keyboard focus, and not on a mouse click", async ({ page }) => {
  await page.goto("/editor");
  const node = page.locator(".react-flow__node").first();
  await expect(node).toBeVisible();
  await node.click();
  await expect(node).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Tab");
  const focused = page.locator(".react-flow__node:focus-visible");
  await expect(focused).toHaveCount(1);
  await expect(focused).toHaveCSS("outline-style", "solid");
  await expect(focused).toHaveCSS("outline-color", "rgb(37, 99, 235)");
});
