import { expect, test, type Page } from '@playwright/test';

const input = (page: Page) => page.getByLabel('Company identifiers', { exact: true });
const cards = (page: Page) => page.getByTestId('result-card');
const check = (page: Page) => page.getByRole('button', { name: 'Check identifiers' }).click();
const filter = (page: Page, name: string) => page.getByRole('group', { name: 'Filter results' }).getByRole('button', { name });
const summary = (page: Page, key: string) => page.getByTestId(`summary-${key}`).locator('dd');

/** Use the browser's clipboard paste interaction, not incremental text insertion. */
async function pasteLargeInput(page: Page, value: string) {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.evaluate(async text => { await navigator.clipboard.writeText(text); }, value);
  await input(page).focus();
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+V' : 'Control+V');
  await expect.poll(() => input(page).evaluate(element => (element as HTMLTextAreaElement).value.length)).toBe(value.length);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'CIN & LLPIN checker' })).toBeVisible();
});

test('empty and whitespace-only checks are explained, then examples can be loaded', async ({ page }) => {
  await expect(page.getByTestId('empty-results')).toBeVisible();
  await check(page);
  await expect(page.getByRole('alert')).toHaveText('Enter at least one CIN or LLPIN before checking.');
  await input(page).fill('  \n\t\n');
  await check(page);
  await expect(page.getByRole('alert')).toHaveText('Enter at least one CIN or LLPIN before checking.');
  await page.getByRole('button', { name: 'Try examples' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(input(page)).toHaveValue(/L17110MH1973PLC019786\n/);
  await expect(cards(page)).toHaveCount(0);
  await check(page);
  await expect(cards(page)).toHaveCount(5);
});

test('examples show decoded fields, every issue, all three outcomes, filters and clear', async ({ page }) => {
  await page.getByRole('button', { name: 'Try examples' }).click();
  await check(page);
  await expect(summary(page, 'total')).toHaveText('5');
  await expect(summary(page, 'valid')).toHaveText('3');
  await expect(summary(page, 'needs_verification')).toHaveText('1');
  await expect(summary(page, 'invalid')).toHaveText('1');
  const first = cards(page).filter({ hasText: 'L17110MH1973PLC019786' });
  await expect(first.getByText('Maharashtra')).toBeVisible();
  await expect(first.getByText('1973', { exact: true })).toBeVisible();
  await expect(first.getByText('Public limited company')).toBeVisible();
  await expect(first.getByText('Listed', { exact: true })).toBeVisible();
  await expect(first.getByText('019786', { exact: true })).toBeVisible();
  const pn = cards(page).filter({ hasText: 'U29309PN2017PTC172718' });
  await expect(pn.getByText('Maharashtra')).toBeVisible();
  const llp = cards(page).filter({ hasText: 'AAA-1234' });
  await expect(llp.getByText('State and incorporation year are not encoded in LLPINs.')).toBeVisible();
  await expect(llp.getByText('Not applicable')).toBeVisible();
  const warning = cards(page).filter({ hasText: 'U72900CG2020PTC123456' });
  await expect(warning.getByText('Not confirmed')).toBeVisible();
  await expect(warning.getByText(/State code CG may refer to Chhattisgarh/)).toBeVisible();
  const invalid = cards(page).filter({ hasText: 'X17110ZZ2099ABC01978A' });
  await expect(invalid.locator('.issue-panel--error li')).toHaveCount(5);
  await filter(page, 'Valid 3').click();
  await expect(cards(page)).toHaveCount(3);
  await expect(page.locator('[data-testid="result-card"][data-status="valid"]')).toHaveCount(3);
  await filter(page, 'Needs verification 1').click();
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first()).toHaveAttribute('data-status', 'needs_verification');
  await filter(page, 'Invalid 1').click();
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first()).toHaveAttribute('data-status', 'invalid');
  await filter(page, 'All 5').click();
  await expect(cards(page)).toHaveCount(5);
  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(input(page)).toHaveValue('');
  await expect(cards(page)).toHaveCount(0);
  await expect(page.getByTestId('empty-results')).toBeVisible();
});

test('empty filters, mixed warnings/errors, and input changes are correctly reflected', async ({ page }) => {
  await input(page).fill('AAA-1234');
  await check(page);
  await expect(cards(page)).toHaveCount(1);
  await filter(page, 'Invalid 0').click();
  await expect(page.getByTestId('empty-filter')).toBeVisible();
  await input(page).fill('  aaa-1234  \n\nAAA-1234\nU72900CG2099PTC123456');
  await expect(cards(page)).toHaveCount(0);
  await check(page);
  await expect(cards(page)).toHaveCount(3);
  await expect(page.getByText('1 blank line ignored.')).toBeVisible();
  await expect(page.getByText('1 duplicate entry retained.')).toBeVisible();
  await expect(cards(page).nth(1).getByText('Also entered on line 1.')).toBeVisible();
  const mixed = cards(page).last();
  await expect(mixed).toHaveAttribute('data-status', 'invalid');
  await expect(mixed.locator('.issue-panel--error li')).toHaveCount(1);
  await expect(mixed.locator('.issue-panel--warning li')).toHaveCount(1);
});

test('10,000 mixed entries stay paginated; page and filter controls remain responsive', async ({ page }, testInfo) => {
  const raw = Array.from({ length: 10_000 }, (_, i) => {
    const serial = String(i + 1).padStart(6, '0');
    switch (i % 4) {
      case 0: return `L17110MH1973PLC${serial}`;
      case 1: return `AAA-${String(Math.floor(i / 4) + 1).padStart(4, '0')}`;
      case 2: return `U72900CG2020PTC${serial}`;
      default: return `U72900ZZ2020PTC${serial}`;
    }
  }).join('\n');

  const pageErrors: string[] = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  const pasteStart = Date.now();
  await pasteLargeInput(page, raw);
  const pasteMs = Date.now() - pasteStart;
  await page.evaluate(() => {
    const monitor = { active: true, gaps: [] as number[], last: performance.now() };
    const w = window as typeof window & { cinFrameMonitor?: typeof monitor };
    w.cinFrameMonitor = monitor;
    function frame(now: number) {
      if (!monitor.active) return;
      monitor.gaps.push(now - monitor.last);
      monitor.last = now;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  const start = Date.now();
  await check(page);
  await expect(summary(page, 'total')).toHaveText('10,000');
  await expect(summary(page, 'valid')).toHaveText('5,000');
  await expect(summary(page, 'needs_verification')).toHaveText('2,500');
  await expect(summary(page, 'invalid')).toHaveText('2,500');
  await expect(cards(page)).toHaveCount(20);
  const checkMs = Date.now() - start;
  await expect(cards(page).first()).toContainText('Line 1');
  await expect(cards(page).last()).toContainText('Line 20');

  const nextStart = Date.now();
  const topPagination = page.getByRole('navigation', { name: 'Results pagination', exact: true });
  await topPagination.getByRole('button', { name: 'Next' }).click();
  await expect(cards(page).first()).toContainText('Line 21');
  await expect(cards(page)).toHaveCount(20);
  const pageMs = Date.now() - nextStart;
  await expect(topPagination.getByText('Page 2 of 500')).toBeVisible();

  const filterStart = Date.now();
  await filter(page, 'Invalid 2,500').click();
  await expect(cards(page)).toHaveCount(20);
  await expect(cards(page).first()).toContainText('Line 4');
  await expect(page.locator('[data-testid="result-card"][data-status="invalid"]')).toHaveCount(20);
  await expect(topPagination.getByText('Page 1 of 125')).toBeVisible();
  const filterMs = Date.now() - filterStart;

  const frames = await page.evaluate(() => {
    const w = window as typeof window & { cinFrameMonitor?: { active: boolean; gaps: number[] } };
    const monitor = w.cinFrameMonitor!;
    monitor.active = false;
    return { frames: monitor.gaps.length, longestGapMs: Math.round(Math.max(0, ...monitor.gaps)) };
  });

  const metrics = { pasteMs, checkMs, pageMs, filterMs, ...frames, renderedCards: 20, totalInput: 10_000 };
  await testInfo.attach('browser-performance-observation.json', { body: JSON.stringify(metrics, null, 2), contentType: 'application/json' });
  console.log('10,000-entry browser observation:', JSON.stringify(metrics));
  expect(frames.frames).toBeGreaterThan(0);
  expect(pageErrors).toEqual([]);
  // Browser timings are observations, not fixed speed guarantees; test timeout catches a hung page.
});

test('last partial page and filter reset render the correct ranges', async ({ page }) => {
  const values = Array.from({ length: 21 }, (_, i) => `AAA-${String(i + 1).padStart(4, '0')}`);
  await input(page).fill(values.join('\n'));
  await check(page);
  await expect(cards(page)).toHaveCount(20);
  const nav = page.getByRole('navigation', { name: 'Results pagination', exact: true });
  await expect(nav.getByRole('button', { name: 'Previous' })).toBeDisabled();
  await nav.getByRole('button', { name: 'Next' }).click();
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first()).toContainText('AAA-0021');
  await expect(nav.getByRole('button', { name: 'Next' })).toBeDisabled();
  await filter(page, 'Valid 21').click();
  await expect(cards(page)).toHaveCount(20);
  await expect(nav.getByText('Page 1 of 2')).toBeVisible();
});

test('phone widths and a 100,000-character malformed line do not overflow', async ({ page }) => {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.getByRole('button', { name: 'Try examples' }).click();
    await check(page);
    await expect(cards(page)).toHaveCount(5);
    await expect(page.getByRole('button', { name: 'Check identifiers' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const cardOverflows = await cards(page).evaluateAll(elements =>
      elements.some(element => element.scrollWidth > element.clientWidth + 1),
    );
    expect(cardOverflows).toBe(false);
  }

  await input(page).fill('x'.repeat(100_000));
  await check(page);
  await expect(cards(page)).toHaveCount(1);
  await expect(cards(page).first()).toHaveAttribute('data-status', 'invalid');
  await expect(cards(page).first()).toContainText('Showing first 160 of 1,00,000 characters.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('bulk clipboard paste replaces only selected text and preserves the rest of the list', async ({ page }) => {
  await input(page).fill('AAA-1234\nREMOVE\nBBB-1234');
  const inserted = Array.from({ length: 1_500 }, (_, i) => `CCC-${String(i + 1).padStart(4, '0')}`).join('\n');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.evaluate(async text => { await navigator.clipboard.writeText(text); }, inserted);
  await input(page).focus();
  await input(page).evaluate(element => (element as HTMLTextAreaElement).setSelectionRange(9, 15));
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+V' : 'Control+V');
  // Compare the entire value without rendering a huge assertion string.
  expect(await input(page).evaluate((element, expected) => (element as HTMLTextAreaElement).value === expected,
    `AAA-1234\n${inserted}\nBBB-1234`)).toBe(true);
  await check(page);
  await expect(summary(page, 'total')).toHaveText('1,502');
  await expect(summary(page, 'valid')).toHaveText('1,502');
  await expect(cards(page)).toHaveCount(20);
});

test('editing or loading examples cancels stale work and no stale results appear', async ({ page }) => {
  await pasteLargeInput(page, 'AAA-1234\n'.repeat(10_000));
  await check(page);
  await page.getByRole('button', { name: 'Try examples' }).click();
  await expect(cards(page)).toHaveCount(0);
  await check(page);
  await expect(summary(page, 'total')).toHaveText('5');
  await expect(cards(page)).toHaveCount(5);
});
