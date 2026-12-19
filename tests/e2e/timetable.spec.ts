import { expect, test } from '@playwright/test';

test.describe('Smart Timetable (ჭკვიანი ცხრილი) End-to-End Flow', () => {
  test('Admin logs in, registers absence, approves AI substitution, and Student sees the live change', async ({
    page,
  }) => {
    await page.goto('/');

    // 1. Navigate to Auth and log in as Admin
    await page.getByRole('button', { name: 'სისტემაში შესვლა' }).first().click();
    await page.getByTestId('demo-login-admin').click();

    await expect(page.getByText('სასწავლო ნაწილის დეშბორდი')).toBeVisible();

    // 2. Open Substitutions tab and register an absence for გიორგი ბერიძე
    await page.getByRole('button', { name: /ჩანაცვლებები/ }).click();
    await expect(page.getByText('გაცდენის რეგისტრაცია')).toBeVisible();

    await page.getByTestId('submit-absence-btn').click();

    // 3. Approve the top AI substitution proposal
    const approveBtn = page.locator('[data-testid^="approve-sub-"]').first();
    await expect(approveBtn).toBeVisible();
    await approveBtn.click();

    await expect(page.getByText('ჩანაცვლება დამტკიცდა და შეტყობინებები გაიგზავნა!')).toBeVisible();

    // 4. Log out and sign in as Student/Parent (9ბ)
    await page.getByRole('button', { name: 'გასვლა' }).first().click();
    await page.getByRole('button', { name: 'სისტემაში შესვლა' }).first().click();
    await page.getByTestId('demo-login-student').click();

    // 5. Check Student Changes tab for live update
    await page.getByRole('button', { name: /ცვლილებები/ }).click();
    await expect(page.getByText(/შემცვლელი პედაგოგი:/)).toBeVisible();
  });
});
