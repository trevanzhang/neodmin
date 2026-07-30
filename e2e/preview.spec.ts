import { expect, test } from '@playwright/test';

test('@preview capture the branded dashboard for the README', async ({ page, context }) => {
  test.skip(process.env.CAPTURE_PREVIEW !== 'true', 'Run through bun run preview:capture.');

  await page.setViewportSize({ width: 1440, height: 900 });
  await context.addCookies([
    {
      name: 'sidebar_state',
      value: 'true',
      domain: '127.0.0.1',
      path: '/'
    }
  ]);
  await page.goto('/en/dashboard/overview');
  await expect(page.getByRole('link', { name: 'Open Neodmin dashboard' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible();
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
  const queryDevtools = page.getByRole('button', { name: 'Open Tanstack query devtools' });
  if (await queryDevtools.count()) {
    await queryDevtools.evaluate((element) => {
      element.style.display = 'none';
    });
  }
  await page.screenshot({
    path: 'public/neodmin-dashboard.png',
    animations: 'disabled'
  });
});
