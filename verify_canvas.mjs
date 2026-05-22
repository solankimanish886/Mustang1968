import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
page.setDefaultTimeout(15000);
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto('http://localhost:54291/', { waitUntil: 'networkidle' });

const skipBtn = page.locator('#splashEnter');
if (await skipBtn.isVisible()) { await skipBtn.click(); await page.waitForTimeout(1200); }

await page.locator('#configurator').scrollIntoViewIfNeeded();
await page.waitForTimeout(1500); // let images load + paint

// Verify canvas elements replaced img elements
const frontTag  = await page.locator('#carFrontImg').evaluate(el => el.tagName.toLowerCase());
const sideTag   = await page.locator('#carSideImg').evaluate(el => el.tagName.toLowerCase());
const rearTag   = await page.locator('#carRearImg').evaluate(el => el.tagName.toLowerCase());
console.log('Element tags (should all be canvas):', frontTag, sideTag, rearTag);

// Verify canvas has been painted (width > 0 means drawImage ran)
const frontW = await page.locator('#carFrontImg').evaluate(el => el.width);
const frontH = await page.locator('#carFrontImg').evaluate(el => el.height);
console.log('Front canvas resolution:', frontW, 'x', frontH, '(>0 = painted)');

// Sample a pixel from center of front canvas — should not be pure black (0,0,0)
// if the image drew AND color blend ran
const centerPixel = await page.locator('#carFrontImg').evaluate(el => {
  const ctx = el.getContext('2d');
  const d = ctx.getImageData(Math.floor(el.width/2), Math.floor(el.height/2), 1, 1).data;
  return { r: d[0], g: d[1], b: d[2], a: d[3] };
});
console.log('Center pixel (matte-black, expect non-zero):', centerPixel);
await page.screenshot({ path: 'C:/Users/admin/AppData/Local/Temp/cv_1_matte.png' });

// Switch to Metallic Red — sample center pixel, should have red channel dominant
await page.locator('.cfg-swatch[data-color="metallic-red"]').click();
await page.waitForTimeout(600);
const redPixel = await page.locator('#carFrontImg').evaluate(el => {
  const ctx = el.getContext('2d');
  const d = ctx.getImageData(Math.floor(el.width/2), Math.floor(el.height/2), 1, 1).data;
  return { r: d[0], g: d[1], b: d[2] };
});
console.log('Center pixel (metallic-red, R should be highest):', redPixel);
console.log('Red dominant:', redPixel.r > redPixel.g && redPixel.r > redPixel.b ? 'YES' : 'NO');
await page.screenshot({ path: 'C:/Users/admin/AppData/Local/Temp/cv_2_red.png' });

// Pearl White
await page.locator('.cfg-swatch[data-color="pearl-white"]').click();
await page.waitForTimeout(600);
const whitePixel = await page.locator('#carFrontImg').evaluate(el => {
  const ctx = el.getContext('2d');
  const d = ctx.getImageData(Math.floor(el.width/2), Math.floor(el.height/2), 1, 1).data;
  return { r: d[0], g: d[1], b: d[2] };
});
console.log('Center pixel (pearl-white, should be lighter than matte):', whitePixel);
await page.screenshot({ path: 'C:/Users/admin/AppData/Local/Temp/cv_3_white.png' });

// Racing Blue
await page.locator('.cfg-swatch[data-color="racing-blue"]').click();
await page.waitForTimeout(600);
const bluePixel = await page.locator('#carFrontImg').evaluate(el => {
  const ctx = el.getContext('2d');
  const d = ctx.getImageData(Math.floor(el.width/2), Math.floor(el.height/2), 1, 1).data;
  return { r: d[0], g: d[1], b: d[2] };
});
console.log('Center pixel (racing-blue, B should be highest):', bluePixel);
console.log('Blue dominant:', bluePixel.b > bluePixel.r ? 'YES' : 'NO');
await page.screenshot({ path: 'C:/Users/admin/AppData/Local/Temp/cv_4_blue.png' });

// Gold
await page.locator('.cfg-swatch[data-color="gold-edition"]').click();
await page.waitForTimeout(600);
await page.screenshot({ path: 'C:/Users/admin/AppData/Local/Temp/cv_5_gold.png' });

// Dark Silver
await page.locator('.cfg-swatch[data-color="dark-silver"]').click();
await page.waitForTimeout(600);
await page.screenshot({ path: 'C:/Users/admin/AppData/Local/Temp/cv_6_silver.png' });

// No cfg-color-tint elements should remain
const tintCount = await page.locator('.cfg-color-tint').count();
console.log('Leftover cfg-color-tint elements (should be 0):', tintCount);

await browser.close();
console.log('DONE');
