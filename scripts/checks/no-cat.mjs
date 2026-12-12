// The cat is off the desk (Noah, 2026-12-12: "remove the cat"). Nothing of it is on the page or
// shipped with the site, and the desk is back to drawing nothing while nothing moves.
// Its own checks are parked in scripts/checks/parked/desk-cat.mjs.

export default async function noCat({ base, open, check, sceneReady, settle, frames }) {
  // `cat: true` means no hold on the cat: if one were there, it would breathe and draw frames.
  const { context, page, errors } = await open("/", { cat: true });
  const asked = [];
  page.on("request", (r) => /\/models\/cat|cat\.bin/i.test(new URL(r.url()).pathname) && asked.push(r.url()));
  await page.reload({ waitUntil: "networkidle" });
  await sceneReady(page);
  await settle(page);
  await page.mouse.move(700, 40);
  await page.waitForTimeout(1500);

  check("no cat: there is no cat on the desk", await page.evaluate(() => window.__cat === undefined));
  check("no cat: nothing of it is asked for", asked.length === 0, asked.slice(0, 2).join(" | "));
  const before = await frames(page);
  await page.waitForTimeout(2500);
  const drawn = (await frames(page)) - before;
  check("no cat: the resting desk draws no frames", drawn === 0, `${drawn} frames in 2.5 s`);
  check("no cat: no console errors", errors.length === 0, errors.slice(0, 2).join(" | "));
  await context.close();

  const model = await fetch(`${base}/models/cat.bin`);
  check("no cat: its model is not on the site", model.status === 404, `status ${model.status}`);
}
