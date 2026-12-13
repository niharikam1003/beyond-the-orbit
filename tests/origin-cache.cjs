// Only run against the local, generation-disabled preview after Origin is cached.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage({viewport:{width:1000,height:740}});
    page.setDefaultTimeout(60000);
    const calls = [];
    page.on("request", r => { if (r.url().includes("/api/narration")) calls.push(r.method()); });
    const click = name => page.getByRole("button",{name,exact:true}).click();
    const enter = () => page.locator(".enter-button").click();
    const stop = () => click("Stop narration");
    let transcript;
    async function visit() {
      await page.locator(".planet-navigation-tray button").first().click();
      await click("Choose narration mode");
      await click("AI Overview");
      const response = page.waitForResponse(r=>r.url().endsWith("/api/narration?planet=origin"));
      await click("Play narration");
      const data = await (await response).json();
      assert.equal(data.generated,true);
      if (transcript) assert.deepEqual(data.segments,transcript);
      transcript=data.segments;
      await page.getByText("Speaking AI Overview",{exact:true}).waitFor();
      assert.ok(transcript.includes(await page.locator(".companion-caption").innerText()));
      assert.equal(await page.locator(".companion-model canvas").count(),1);
      await stop();
      console.log("Cached Overview, native speech and matching captions",calls.length);
    }
    await page.goto("http://127.0.0.1:3014",{waitUntil:"domcontentloaded"});
    await enter();
    await visit();
    await click("Choose narration mode");
    await click("Play narration");
    await page.getByText("Speaking AI Overview",{exact:true}).waitFor();
    assert.deepEqual(calls,["POST"]);
    await stop();
    await page.locator(".origin-return").click();
    await page.locator(".companion-mic").waitFor({state:"detached"});
    await visit();
    await page.reload({waitUntil:"domcontentloaded"});
    await enter();
    await visit();
    assert.deepEqual(calls,["POST","POST","POST"]);
    console.log("Replay, revisit and refresh passed");
  } finally { await browser.close(); }
})().catch(e=>{console.error(e.name,e.message.slice(0,180));process.exitCode=1});
