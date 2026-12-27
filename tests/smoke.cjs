// Optional browser smoke test; requires Playwright and Chromium.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const os = require("node:os");
const fs = require("node:fs");
(async ()=>{
  const dir=path.resolve(__dirname,"..");
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),"cinema-test-"));
  const context=await chromium.launchPersistentContext(profile,{
    headless:true, channel:"chromium", executablePath:process.env.CHROMIUM_PATH||"/usr/bin/chromium",
    args:["--no-sandbox","--disable-extensions-except="+dir,"--load-extension="+dir]
  });
  try {
    const page=await context.newPage();
    await page.goto("file://"+path.join(dir,"demo.html"));
    const root=page.locator("#zc-root");
    const veil=root.locator("#veil");
    await root.locator("#toggle").click();
    for (const [label,mood] of [["설렘","romance"],["슬픔","sadness"],["분노","anger"],["긴장","tension"],["평온","calm"]]){
      await page.getByRole("button",{name:label,exact:true}).click();
      await page.waitForFunction(m=>document.querySelector("#zc-root").shadowRoot.querySelector("#veil").dataset.mood===m,mood);
    }
    await root.locator("#mode").selectOption("romance");
    await page.getByRole("button",{name:"분노",exact:true}).click();
    await page.waitForTimeout(850);
    assert.equal(await veil.getAttribute("data-mood"),"romance");
    await root.locator("#enabled").uncheck();
    assert.equal(await veil.isVisible(),false);
    await root.locator("#enabled").check();
    await root.locator("#strength").fill("0");
    assert.equal(await veil.isVisible(),false);
    await root.locator("#strength").fill("70");
    assert.equal(await veil.isVisible(),true);
    await root.locator("#mode").selectOption("auto");
    await page.getByRole("button",{name:"설렘",exact:true}).click();
    await page.waitForFunction(()=>document.querySelector("#zc-root").shadowRoot.querySelector("#veil").dataset.mood==="romance");
    if(process.env.SCREENSHOT)await page.screenshot({path:process.env.SCREENSHOT});
    console.log("Browser smoke test passed: 5 moods, manual lock, toggle, intensity, auto mode");
  } finally {await context.close();fs.rmSync(profile,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1)});
