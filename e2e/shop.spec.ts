import { bagButton, expect, fillAddress, test } from './helpers';

test('a guest finds a dress, chooses a size, adds jewellery and orders', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Maison Rouge');
  await page.getByRole('button', { name: 'Search' }).click();
  await page.getByRole('combobox', { name: 'Search the shop' }).fill('miniut');
  await page.getByRole('option', { name: /^Minuit dress/ }).click();
  await expect(page).toHaveURL(/\/shop\/minuit-dress\//);
  const add = page.locator('.buy').getByRole('button', { name: 'Add to bag' }), bag = page.getByRole('dialog', { name: 'Your bag' });
  await add.click(); await expect(page.getByText('Choose a size first')).toBeVisible(); await expect(bag).toBeHidden();
  await page.getByRole('radio', { name: '38', exact: true }).check(); await add.click();
  await expect(bag).toContainText('Midnight, size 38'); await expect(bag).toContainText('€1,190');
  await bag.getByRole('button', { name: 'Close bag' }).click();
  await page.goto('/shop/fil-hoops/'); await page.getByRole('radio', { name: 'Silver' }).check();
  await expect(page.locator('.frames img').first()).toHaveAttribute('alt', /in silver/);
  await add.click(); await expect(bag).toContainText('Add a second Fil piece'); await bag.getByRole('button', { name: 'Close bag' }).click();
  await page.goto('/shop/fil-cuff/'); await add.click(); await expect(bag).toContainText('Fil set saving'); await expect(bag).toContainText('€2,288');   // 1190 + (480 + 740) less 10%
  await bag.getByRole('link', { name: 'Check out' }).click();

  await page.getByRole('button', { name: /^Place order/ }).click();
  await expect(page.getByText('Enter a valid email address')).toBeVisible(); await expect(page.getByLabel('Email')).toBeFocused();
  await page.getByLabel('Email').fill('sam@example.com'); await fillAddress(page);
  await page.getByRole('radio', { name: /Express/ }).check();
  await page.getByRole('button', { name: 'Place order, €2,318' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Thank you, your order is in');
  await expect(page.getByText('To pay on delivery.')).toBeVisible(); await expect(bagButton(page)).toHaveAccessibleName('Bag');
  await page.reload(); await expect(page.getByText('€2,318')).toBeVisible();     // the private link works on its own
});

test('filters, sorting and the back button agree with the address', async ({ page }) => {
  await page.goto('/women/'); await expect(page.locator('.card')).toHaveCount(46);
  await page.getByRole('group', { name: 'Category' }).getByRole('button', { name: 'Shoes' }).click(); await expect(page).toHaveURL(/category=shoes/); await expect(page.locator('.card')).toHaveCount(6);
  await page.getByRole('button', { name: /^Filter/ }).click(); const panel = page.getByRole('dialog', { name: 'Filters' });
  await panel.getByLabel('Black').check(); await expect(page).toHaveURL(/colour=Black/); await panel.getByLabel('€500 to €1,000').check();
  await panel.getByRole('button', { name: 'Show 2 pieces' }).click(); await expect(page.locator('.card')).toHaveCount(2);
  await page.reload(); await expect(page.locator('.card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Clear all' }).click(); await expect(page.locator('.card')).toHaveCount(6);
  await page.getByLabel('Sort by').selectOption('price-down'); await expect(page.locator('.card h3').first()).toHaveText('Fold-over boot');
  await page.locator('.card h3 a').first().click(); await expect(page.locator('h1')).toHaveText('Fold-over boot');
  await page.goBack(); await expect(page).toHaveURL(/sort=price-down/); await expect(page.locator('.card h3').first()).toHaveText('Fold-over boot');
  await page.goto('/shop/?q=zzzz'); await expect(page.getByText('Nothing matches all of that.')).toBeVisible();
});

test('the bag survives a reload and respects limits', async ({ page }) => {
  await page.goto('/shop/beret/'); await page.locator('.buy').getByRole('button', { name: 'Add to bag' }).click();
  const bag = page.getByRole('dialog', { name: 'Your bag' });
  for (let i = 0; i < 4; i++) await bag.getByRole('button', { name: 'One more' }).first().click();
  await expect(bag.getByRole('button', { name: 'One more' }).first()).toBeDisabled(); await expect(bag).toContainText('€800');
  await page.reload(); await bagButton(page).click(); await expect(bag.locator('output')).toHaveText('5');
  await bag.getByRole('button', { name: /^Remove/ }).click(); await expect(bag).toContainText('Nothing in here yet.');
  await page.keyboard.press('Escape'); await expect(bag).toBeHidden();
});

test('pictures enlarge, zoom and move on', async ({ page }) => {
  await page.goto('/shop/minuit-dress/'); await page.getByRole('button', { name: /^Enlarge: Minuit dress, worn, full length/ }).click();
  const zoom = page.getByRole('dialog', { name: 'Minuit dress, enlarged' }), img = zoom.locator('img'), small = (await img.boundingBox())!.width;
  await img.click(); await expect.poll(async () => (await img.boundingBox())!.width).toBeGreaterThan(small * 1.4);
  await zoom.getByRole('button', { name: 'Next picture' }).click(); await expect(img).toHaveAttribute('alt', /with a red bag/); await page.keyboard.press('Escape'); await expect(zoom).toBeHidden();
  await page.getByRole('button', { name: 'Size guide' }).click(); await expect(page.getByRole('dialog', { name: 'Size guide' })).toContainText('Women, French sizes');
});

test('the menu reaches every department', async ({ page, isMobile }) => {
  await page.goto('/');
  if (isMobile) { await page.getByRole('button', { name: 'Open menu' }).click(); await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Men', exact: true }).click(); }
  else { await page.getByRole('button', { name: 'Shop', exact: true }).click(); await page.locator('#mega').getByRole('link', { name: 'Tailoring' }).click(); }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(isMobile ? 'Men' : 'Tailoring');
});

test('a message to the house is sent', async ({ page }) => {
  await page.goto('/contact/'); await page.getByRole('button', { name: 'Send message' }).click(); await expect(page.getByText('Enter your name')).toBeVisible();
  await page.getByLabel('Name').fill('Sam'); await page.getByLabel('Email').fill('sam@example.com'); await page.getByLabel('Message').fill('Does the ulster run large?');
  await page.getByRole('button', { name: 'Send message' }).click(); await expect(page.getByText('We have your message')).toBeVisible();
});

test('the 3D bag loads, changes colour and moves to the clasp', async ({ page }) => {
  await page.goto('/shop/sac-aiguille/'); await page.getByRole('button', { name: 'Turn it in 3D' }).click();
  await expect(page.locator('.viewer.live')).toBeVisible({ timeout: 30_000 }); await page.waitForTimeout(1000);
  const canvas = page.locator('.viewer canvas'), a = await canvas.screenshot();
  await page.getByRole('button', { name: 'Clasp' }).click(); await page.waitForTimeout(1500);
  const b = await canvas.screenshot(); expect(b.equals(a)).toBe(false);
  await page.getByRole('radio', { name: 'Ivory' }).check(); await expect(canvas).toHaveAttribute('aria-label', /Ivory/); await page.waitForTimeout(800);
  expect((await canvas.screenshot()).equals(b)).toBe(false);
});

test('without WebGL the still picture stays', async ({ page }) => {
  await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) { return t.startsWith('webgl') ? null : (get as (...x: unknown[]) => unknown).call(this, t, ...a); } as never; });
  await page.goto('/shop/eau-rouge/?view=3d'); await expect(page.locator('.viewer[data-state=failed]')).toBeVisible({ timeout: 30_000 }); await expect(page.locator('.viewer .still')).toBeVisible();
});
test.use({ ignore: /WebGL ?context|WebGLRenderer/i });
