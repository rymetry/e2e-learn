// 第 09 章「自分の言葉で書き直す」の解答例。自分で書いてから見ること。
import { test } from '@e2e-dev/web';
import { credentials, expect } from 'e2e';

// 保存セッション（session: 'alice'）は使わず、このテストの中でサインインする。
// 保存セッションは同じ sid を共有するので、サインアウトがサーバー側のログインごと切れて、
// 並列に走る billing のテストが /login に飛ばされるため。
test('sign out after signing in by itself', async ({ app, browser, screen }) => {
  const alice = credentials.user('alice');
  await app.open('/login');
  await screen.getByLabel('Username').fill(alice.username);
  await screen.getByLabel('Password').fill(alice.password);
  await screen.getByRole('button', 'Sign in').tap();
  await expect(screen.getByText('Signed in as alice')).toBeVisible();

  await app.open('/todos');
  await screen.getByLabel('New todo').fill('Before signing out');
  await screen.getByRole('button', 'Add').tap();
  await expect(screen.getByRole('status')).toHaveText('1 remaining');

  await screen.getByRole('button', 'Sign out').tap();
  await expect(screen.getByRole('link', 'Sign in')).toBeVisible();

  await app.open('/settings/billing');
  await expect(browser).toHaveURL('/login');
});
