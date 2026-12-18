import { expect, test } from "../helpers/clean-page.ts";
import {
  settled,
  stackState,
  top,
  transitionClasses,
} from "../helpers/stack.ts";

// Story: a sheet slides up when it opens and down when it closes, the same way in Chrome and WebKit.
// Motion is checked by direction and end state (sampled every frame), never by timing: the engines differ in frame timing.
// Page: `vkeyboard.html`, where the sixth push is a sheet (`.fw` opens, `.bw` closes, `.fww.dlg` opens three nested sheets).

interface Frame {
  y: number;
  open: boolean;
}

// Records the position of the sheet that is on top when sampling starts, and its vertical position and `open` state on every frame until `stop()` is called.
const startSampling = (page: import("@playwright/test").Page) =>
  page.evaluate(() => {
    const frames: Frame[] = [];
    const w = window as unknown as { __frames: Frame[]; __run: boolean };
    w.__frames = frames;
    w.__run = true;
    // Follow the sheet that is on top now (a closing sheet must not be swapped for the one below it, nor an opening one for an older sheet).
    let followed: HTMLDialogElement | undefined;
    const tick = () => {
      followed ??= [
        ...document.querySelectorAll<HTMLDialogElement>(
          "dialog[is=sheet-view]",
        ),
      ].at(-1);
      const sheet = followed?.isConnected ? followed : undefined;
      if (sheet)
        frames.push({
          y: Math.round(sheet.getBoundingClientRect().y),
          open: sheet.open,
        });
      if (w.__run) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

const stopSampling = (
  page: import("@playwright/test").Page,
): Promise<Frame[]> =>
  page.evaluate(() => {
    const w = window as unknown as { __frames: Frame[]; __run: boolean };
    w.__run = false;
    return w.__frames;
  });

const ys = (frames: Frame[]) => frames.map((f) => f.y);
const isMonotonic = (values: number[], dir: "up" | "down") =>
  values.every(
    (v, i) =>
      0 === i || ("up" === dir ? v <= values[i - 1] : v >= values[i - 1]),
  );

async function pushToSheet(page: import("@playwright/test").Page) {
  for (let depth = 1; depth <= 5; depth++) {
    await top(page, ".fw").click();
    await settled(page);
  }
}

test.beforeEach(async ({ page }) => {
  await page.goto("/vkeyboard.html");
});

test("a sheet slides up when it opens", async ({ page }) => {
  await pushToSheet(page);
  await startSampling(page);
  await top(page, ".fw").click();
  await settled(page);
  const frames = await stopSampling(page);

  expect(await stackState(page)).toMatchObject({ sheets: 1, modalSheets: 1 });
  expect(await transitionClasses(page), "no transition class left").toEqual([]);
  const moving = ys(frames);
  expect(moving.length, "the sheet was sampled").toBeGreaterThan(1);
  expect(moving[0], "starts lower than it ends").toBeGreaterThan(
    moving.at(-1)!,
  );
  expect(isMonotonic(moving, "up"), `only moves up: ${moving}`).toBe(true);
});

test("a sheet slides down when it closes", async ({ page }) => {
  await pushToSheet(page);
  await top(page, ".fw").click();
  await settled(page);

  const restingY = await page.evaluate(() =>
    Math.round(
      document
        .querySelector<HTMLDialogElement>("dialog[is=sheet-view][open]")!
        .getBoundingClientRect().y,
    ),
  );
  await startSampling(page);
  await top(page, ".bw").click();
  await settled(page);
  const frames = await stopSampling(page);

  expect(await stackState(page), "back to five pages").toMatchObject({
    sheets: 0,
    modalSheets: 0,
    contentViews: 5,
  });
  expect(await transitionClasses(page), "no transition class left").toEqual([]);
  const moving = ys(frames);
  expect(moving.length, "the sheet was sampled").toBeGreaterThan(1);
  expect(moving[0], "starts at rest").toBe(restingY);
  expect(moving.at(-1)!, "ends lower than it started").toBeGreaterThan(
    restingY,
  );
  expect(isMonotonic(moving, "down"), `only moves down: ${moving}`).toBe(true);
});

test("nested sheets close one at a time, each sliding down", async ({
  page,
}) => {
  await page.locator(".fww.dlg").click(); // "deep": three nested sheets
  await settled(page);
  expect(await stackState(page)).toMatchObject({ sheets: 3, modalSheets: 3 });

  // The third sheet of the chain has content pages above it, so only the top two closes are sheet closes.
  for (const left of [2, 1]) {
    await startSampling(page);
    await top(page, ".bw").click();
    await settled(page);
    const frames = await stopSampling(page);

    expect(await stackState(page), `${left} sheets left`).toMatchObject({
      sheets: left,
      modalSheets: left,
    });
    expect(await transitionClasses(page)).toEqual([]);
    expect(
      isMonotonic(ys(frames), "down"),
      `only moves down: ${ys(frames)}`,
    ).toBe(true);
  }
});
