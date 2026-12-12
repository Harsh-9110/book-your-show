import { test, expect, Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const modes = [
  { name: 'desktop-light', width: 1440, height: 1000, scheme: 'light' },
  { name: 'desktop-dark', width: 1440, height: 1000, scheme: 'dark' },
  { name: 'mobile-light', width: 390, height: 844, scheme: 'light' },
  { name: 'mobile-dark', width: 390, height: 844, scheme: 'dark' },
] as const;
for (const mode of modes)
  test(`real booking journey and accessibility: ${mode.name}`, async ({ page }) => {
    await page.setViewportSize({ width: mode.width, height: mode.height });
    await page.emulateMedia({ colorScheme: mode.scheme, reducedMotion: 'reduce' });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const checks: Array<{ page: string; violations: unknown[]; passes: number }> = [];
    async function capture(name: string) {
      await page.evaluate(() => document.fonts.ready);
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBe(true);
      const focused = await page.evaluateHandle(() => document.activeElement);
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      checks.push({ page: name, violations: result.violations, passes: result.passes.length });
      await focused.evaluate((node) => {
        if (node instanceof HTMLElement) node.focus({ preventScroll: true });
      });
      await focused.dispose();
      await mkdir('docs/results', { recursive: true });
      await writeFile(
        `docs/results/accessibility-${mode.name}.json`,
        JSON.stringify(checks, null, 2),
      );
      if (process.env.CAPTURE_SCREENSHOTS === '1') {
        await mkdir('docs/screenshots', { recursive: true });
        await page.screenshot({
          path: `docs/screenshots/${mode.name}-${name}.png`,
          fullPage: false,
          animations: 'disabled',
        });
      }
      expect(result.violations, `${mode.name} ${name} accessibility`).toEqual([]);
    }
    await page.goto('/');
    await capture('landing');
    await page.getByRole('link', { name: 'Find your next moment' }).click();
    await capture('login');
    await signIn(
      page,
      process.env.DEMO_EMAIL || 'student@example.com',
      process.env.DEMO_PASSWORD || 'StudentDemo123!',
    );
    await expect(page.getByText('Worth stepping out for')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Book', exact: true }).first()).toBeVisible();
    await capture('explore');
    await page.getByRole('button', { name: 'Book', exact: true }).first().click();
    await capture('booking-sheet');
    await page.getByRole('button', { name: 'Confirm booking' }).click();
    await expect(page.getByRole('heading', { name: "You're on the list." })).toBeVisible();
    await capture('digital-ticket');
    await page.getByRole('button', { name: 'Close dialog' }).click();
    await page.getByRole('link', { name: 'My tickets', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Cancel booking' }).first()).toBeVisible();
    await capture('bookings');
    await page.getByRole('button', { name: 'Cancel booking' }).first().click();
    await page.getByRole('button', { name: 'Yes, cancel booking' }).click();
    await expect(page.getByText('Booking cancelled. Your seats have been returned.')).toBeVisible();
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByLabel('Describe your plan').fill('music');
    await page.getByRole('button', { name: 'Find my plan' }).click();
    await expect(page.getByRole('button', { name: 'Show these results' })).toBeVisible();
    await capture('smart-search');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await page.getByRole('link', { name: 'Sign in', exact: true }).click();
    await signIn(
      page,
      process.env.ADMIN_EMAIL || 'admin@example.com',
      process.env.ADMIN_PASSWORD || 'AdminDemo123!',
    );
    await page.getByRole('link', { name: 'Manage', exact: true }).click();
    await expect(page.getByText('Your line-up')).toBeVisible();
    await capture('admin');
    expect(errors).toEqual([]);
  });
async function signIn(page: Page, email: string, password: string) {
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
}
