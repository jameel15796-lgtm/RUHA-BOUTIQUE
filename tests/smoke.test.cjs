const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

test('RUHA pages load and primary navigation works', async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  try {
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    assert.match(await page.title(), /RUHA Boutique/i);
    assert.equal(await page.locator('h1').count(), 1);
    await page.getByRole('link', { name: /explore the collections/i }).first().click();
    await page.waitForURL('**/collections.html');
    assert.match(await page.title(), /RUHA/i);
    await page.goto('http://127.0.0.1:4173/contact.html', { waitUntil: 'domcontentloaded' });
    assert.match(await page.title(), /RUHA/i);
    assert.deepEqual(pageErrors, []);
  } finally {
    await browser.close();
  }
});

test('mobile navigation opens and closes', async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    const toggle = page.getByRole('button', { name: /open menu/i });
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('.nav').evaluate(el => el.classList.contains('open')), true);
    await page.locator('.nav a[href="collections.html"]').click();
    assert.equal(await page.locator('.nav').evaluate(el => el.classList.contains('open')), false);
  } finally {
    await browser.close();
  }
});
