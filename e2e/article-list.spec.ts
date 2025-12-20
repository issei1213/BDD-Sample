import { Given, When, Then, Before, After } from "@cucumber/cucumber";
import { Browser, expect, Page } from "@playwright/test";
import { chromium } from "playwright";

let page: Page;
let browser: Browser;
const localhost = "http://localhost:9999";

Before(async function () {
  browser = await chromium.launch();
  page = await browser.newPage();
});

After(async function () {
  await page.close();
  await browser.close();
});

/**
 * 記事一覧表示のシナリオ
 *
 * @feature 記事一覧
 * @scenario 記事一覧が表示されること
 */
Given("記事が存在する", async function () {
  // 開発サーバーが起動していることを前提として、
  // モックデータが既にArticleContextで提供されていることを確認
  await page.goto(localhost);

  // 記事一覧ページにアクセスして、データが読み込まれるのを待つ
  await page.waitForLoadState("networkidle");
});

When("ユーザーが記事一覧ページにアクセスする", async function () {
  // トップページ（記事一覧ページ）にアクセス
  await page.goto(localhost);

  // ページの読み込みが完了するまで待機
  await page.waitForLoadState("domcontentloaded");

  // 記事一覧のタイトルが表示されるまで待機
  await page.waitForSelector('h1:has-text("記事一覧")', { timeout: 5000 });
});

Then("記事タイトルが表示されている", async function () {
  // 記事一覧のタイトルが表示されていることを確認
  const heading = page.locator('h1:has-text("記事一覧")');
  await expect(heading).toBeVisible();

  // 記事カードが表示されていることを確認
  const articleCards = await page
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
    const titleElement = page.locator(`text="${title}"`);
    await expect(titleElement).toBeVisible();
  }

  // 記事数が表示されていることを確認
  const articleCountText = page.locator("text=/\\d+件の記事/");
  await expect(articleCountText).toBeVisible();
});
