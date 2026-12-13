import { test, expect } from '@playwright/test';

const setCode = (page, code, nth = 0) =>
  page.evaluate(([c, n]) => document.querySelectorAll('.CodeMirror')[n].CodeMirror.setValue(c), [code, nth]);

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (e) => { throw e; });
});

test('home shows the hero, rank, sankalpa and all 10 camps on the map', async ({ page }) => {
  await page.goto('/#/');
  await expect(page.locator('.hero h1')).toHaveText('Gurukul');
  await expect(page.locator('#me-chip')).toContainText('Shishya');
  await expect(page.locator('.map-wrap .camp')).toHaveCount(10);
  await expect(page.locator('[data-goal]')).toHaveCount(3);
});

test('choosing a sankalpa and reading TLDRs completes it', async ({ page }) => {
  await page.goto('/#/');
  const tldr = page.locator('[data-goal="tldr3"]');
  if (await tldr.count() === 0) test.skip(true, 'today\'s random sankalpa options do not include tldr3');
  await tldr.click();
  for (const id of ['p-two-pointers', 'p-stack', 'p-heaps']) {
    await page.goto(`/#/lesson/${id}`);
    await page.click('#mark');
  }
  await page.goto('/#/');
  await expect(page.locator('.sankalpa-chosen.done')).toBeVisible();
});

test('a lesson has TLDR + deep dive tabs and awards XP', async ({ page }) => {
  await page.goto('/#/lesson/sd-caching');
  await expect(page.locator('.tab.on')).toContainText('TLDR');
  await page.click('#mark');
  await expect(page.locator('#me-chip')).toContainText('10 XP');
  await page.click('text=Go deeper');
  await expect(page.locator('.tab.on')).toContainText('Deep dive');
  await expect(page.locator('a[href^="https://www.hellointerview.com/learn/system-design/core-concepts/caching"]')).toBeVisible();
  await page.click('#mark');
  await expect(page.locator('#me-chip')).toContainText('30 XP');
});

test('every camp page lists its lessons', async ({ page }) => {
  for (const id of ['start', 'patterns', 'sd-core', 'sd-tech', 'sd-patterns', 'sd-problems', 'data']) {
    await page.goto(`/#/camp/${id}`);
    await expect(page.locator('.lesson-row').first()).toBeVisible();
    expect(await page.locator('.lesson-row').count()).toBeGreaterThan(4);
  }
});

test('Python runs in the browser: wrong answer fails, right answer solves', async ({ page }) => {
  await page.goto('/#/problem/two-sum');
  await page.waitForSelector('.CodeMirror');
  await setCode(page, 'def two_sum(nums, target):\n    return [0, 1]\n');
  await page.click('#submit');
  await expect(page.locator('#out')).toContainText('2 / 5 passed', { timeout: 90000 });
  await setCode(page, 'def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        if target - x in seen:\n            return [seen[target - x], i]\n        seen[x] = i\n');
  await page.click('#submit');
  await expect(page.locator('#out')).toContainText('5 / 5 passed');
  await expect(page.locator('#me-chip')).toContainText('20 XP');
});

test('syntax errors and infinite loops are reported, not hung', async ({ page }) => {
  await page.goto('/#/problem/valid-parentheses');
  await page.waitForSelector('.CodeMirror');
  await setCode(page, 'def is_valid(s)\n    return True\n');
  await page.click('#run');
  await expect(page.locator('#out')).toContainText('SyntaxError', { timeout: 90000 });
  await setCode(page, 'def is_valid(s):\n    while True:\n        pass\n');
  await page.click('#run');
  await expect(page.locator('#out')).toContainText('Time limit', { timeout: 20000 });
  // the runner recovers after a restart
  await setCode(page, 'def is_valid(s):\n    return False\n');
  await page.click('#run');
  await expect(page.locator('#out')).toContainText('passed', { timeout: 60000 });
});

test('linked-list and design problems run through their adapters', async ({ page }) => {
  await page.goto('/#/problem/reverse-list');
  await page.waitForSelector('.CodeMirror');
  await setCode(page, 'def reverse_list(head):\n    prev = None\n    while head:\n        head.next, prev, head = prev, head, head.next\n    return prev\n');
  await page.click('#submit');
  await expect(page.locator('#out')).toContainText('4 / 4 passed', { timeout: 90000 });
  await page.goto('/#/problem/min-stack');
  await page.waitForSelector('.CodeMirror');
  await setCode(page, `class MinStack:
    def __init__(self): self.s = []
    def push(self, v): self.s.append((v, min(v, self.s[-1][1]) if self.s else v))
    def pop(self): self.s.pop()
    def top(self): return self.s[-1][0]
    def getMin(self): return self.s[-1][1]
`);
  await page.click('#submit');
  await expect(page.locator('#out')).toContainText('2 / 2 passed', { timeout: 60000 });
});

test('Drona hints reveal one at a time and lower the XP', async ({ page }) => {
  await page.goto('/#/problem/koko-bananas');
  await expect(page.locator('#worth')).toHaveText('40');
  await page.click('#hint-btn');
  await expect(page.locator('.hint')).toHaveCount(1);
  await expect(page.locator('#worth')).toHaveText('32');
  await page.click('#reveal-btn');
  await expect(page.locator('#answer pre')).toContainText('def min_eating_speed');
  await expect(page.locator('#worth')).toHaveText('0');
});

test('Akhara filters and the full scroll work', async ({ page }) => {
  await page.goto('/#/akhara?diff=Hard');
  await expect(page.locator('.prob-card').first()).toBeVisible();
  const n = await page.locator('.prob-card').count();
  expect(n).toBeGreaterThan(5);
  await expect(page.locator('.prob-card .diff-Easy')).toHaveCount(0);
  await page.goto('/#/scroll');
  await expect(page.locator('#rows tr').first()).toBeVisible();
  expect(await page.locator('#rows tr').count()).toBeGreaterThan(160);
  await page.fill('#sq', 'lru');
  await expect(page.locator('#rows tr')).toHaveCount(1);
  await page.locator('.markbtn[data-mark="review"]').first().click();
  await expect(page.locator('.markbtn.on-review')).toHaveCount(1);
});

test('search finds lessons and problems', async ({ page }) => {
  await page.goto('/#/search?q=kafka');
  await expect(page.locator('.lesson-row').first()).toBeVisible();
  expect(await page.locator('.lesson-row').count()).toBeGreaterThan(2);
});

test('Chakravyuha design round shows phases and a rubric', async ({ page }) => {
  await page.goto('/#/chakravyuha/design');
  await expect(page.locator('.phase')).toHaveCount(5);
  await page.click('#finish');
  await expect(page.locator('#score')).toBeVisible();
  for (let r = 0; r < 5; r++) await page.click(`.pips button[data-r="${r}"][data-v="4"]`);
  await page.click('#save');
  await expect(page.locator('#me-chip')).toContainText('100 XP');
});

test('Chakravyuha coding round loads two problems with a countdown', async ({ page }) => {
  await page.goto('/#/chakravyuha/coding');
  await expect(page.locator('.tab[data-i]')).toHaveCount(2);
  await expect(page.locator('#clock')).toHaveText(/^4[45]:/);
  await expect(page.locator('#hint-btn')).toHaveCount(0);
});

test('the vault rejects a wrong passphrase', async ({ page }) => {
  await page.goto('/#/itihasa');
  await page.fill('#pass', 'definitely-not-it');
  await page.click('#ub');
  await expect(page.locator('#err')).toContainText('did not open', { timeout: 20000 });
});

test('the vault opens with the right passphrase', async ({ page }) => {
  const pass = process.env.VAULT_PASSPHRASE;
  test.skip(!pass, 'VAULT_PASSPHRASE not set (expected in CI)');
  await page.goto('/#/itihasa');
  await page.fill('#pass', pass);
  await page.click('#ub');
  await expect(page.locator('.group-title').first()).toBeVisible({ timeout: 20000 });
  await expect(page.locator('.lesson-row').first()).toBeVisible();
  expect(await page.locator('.lesson-row').count()).toBeGreaterThan(20);
  await page.click('text=Story 1');
  await expect(page.locator('.parchment')).toContainText('Use for');
});

test('progress survives a reload', async ({ page }) => {
  await page.goto('/#/lesson/p-bits');
  await page.click('#mark');
  await page.reload();
  await expect(page.locator('#me-chip')).toContainText('10 XP');
});

test('mobile: bottom nav shows and nothing overflows sideways', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const page = await ctx.newPage();
  for (const h of ['/#/', '/#/lesson/sd-sharding/deep', '/#/problem/lru-cache', '/#/akhara', '/#/chakravyuha']) {
    await page.goto(h);
    await page.waitForTimeout(300);
    await expect(page.locator('.bottomnav')).toBeVisible();
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, `horizontal overflow on ${h}`).toBeLessThanOrEqual(1);
  }
  await ctx.close();
});
