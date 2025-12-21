import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { type CustomWorld } from "../../supports/world";

/**
 * 記事一覧表示のシナリオ
 *
 * @feature 記事一覧
 * @scenario 記事一覧が表示されること
 */
Given("記事が存在する", async function (this: CustomWorld) {
  // 開発サーバーが起動していることを前提として、
  // モックデータが既にArticleContextで提供されていることを確認
  await this.page.goto(this.localhost);

  // 記事一覧ページにアクセスして、データが読み込まれるのを待つ
  await this.page.waitForLoadState("networkidle");
});

When(
  "ユーザーが記事一覧ページにアクセスする",
  async function (this: CustomWorld) {
    // トップページ（記事一覧ページ）にアクセス
    await this.page.goto(this.localhost);

    // ページの読み込みが完了するまで待機
    await this.page.waitForLoadState("domcontentloaded");

    // 記事一覧のタイトルが表示されるまで待機
    await this.page.waitForSelector('h1:has-text("記事一覧")', {
      timeout: 5000,
    });
  }
);

Then("記事タイトルが表示されている", async function (this: CustomWorld) {
  // 記事一覧のタイトルが表示されていることを確認
  const heading = this.page.locator('h1:has-text("記事一覧")');
  await expect(heading).toBeVisible();

  // 記事カードが表示されていることを確認
  const articleCards = await this.page
    .locator(
      '[class*="space-y-6"] > div > article, [class*="space-y-6"] > article, article'
    )
    .count();
  expect(articleCards).toBeGreaterThan(0);

  // 各記事のタイトルが表示されていることを確認
  const articleTitles = [
    "React 19の新機能について",
    "TypeScriptのベストプラクティス",
    "TailwindCSSの便利な使い方",
    "Viteを使った高速な開発環境",
    "React Hooksの活用方法",
  ];

  for (const title of articleTitles) {
    const titleElement = this.page.locator(`text="${title}"`);
    await expect(titleElement).toBeVisible();
  }

  // 記事数が表示されていることを確認
  const articleCountText = this.page.locator("text=/\\d+件の記事/");
  await expect(articleCountText).toBeVisible();
});
