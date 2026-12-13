const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage({reducedMotion:"reduce", viewport:{width:390,height:844}});
    page.setDefaultTimeout(20000);
    const calls=[];
    page.on("request",r=>{if(r.url().includes("/api/narration")) calls.push(r.method())});
    page.on("pageerror",e=>console.log("page error",e.name));
    await page.addInitScript(()=>{
      Object.defineProperty(window,"speechSynthesis",{value:{speak(u){u.onstart()},cancel(){},pause(){},resume(){}}});
    });
    const base=process.env.ORBIT_URL || "http://localhost:3012";
    await page.goto(base,{waitUntil:"domcontentloaded"});
    console.log(await page.title());
    const click = name=>page.getByRole("button",{name,exact:true}).click();
    await page.locator(".enter-button").click();
    for(let i=0;i<5;i++){
      const dest=page.locator(".planet-navigation-tray button").nth(i);
      await dest.click();
      await page.locator(".companion-mic").waitFor();
      assert.equal(calls.length,i===0?0:2);
      await click("Choose narration mode");
      const box=await page.locator(".companion-narration").boundingBox();
      console.log(i,box,await page.locator(".companion-model canvas").count());
      if(i===0){
        await click("Play narration");
        await page.locator(".companion-caption").waitFor();
        await click("Pause narration");
        await click("Resume narration");
        await click("Mute narration");
        await click("Unmute narration");
        await click("AI Overview");
        await click("Play narration");
        await page.locator(".companion-caption").waitFor();
        await click("Stop narration");
        await click("Choose narration mode");
        await click("Play narration");
        await page.locator(".companion-caption").waitFor();
        assert.deepEqual(calls,["GET","POST"]);
      }
      await click("Stop narration");
      await page.locator("." + ["origin","nexus","command","innovation","certifications"][i] + "-return").click();
      await page.locator(".companion-mic").waitFor({state:"detached"});
    }
    await page.goto(base+"/admin");
    console.log("Admin",new URL(page.url()).pathname);
  } finally {await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,650));process.exitCode=1});
