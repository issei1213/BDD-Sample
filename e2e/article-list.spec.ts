import { test, expect } from "@playwright/test";

test.describe("記事一覧ページ", () => {
  test.beforeEach(async ({ page }) => {
    // localStorageをクリアして初期状態にする
    await page.goto("/");
    await page.evaluate(() => {
      localStorage.clear();
    });
    await page.reload();
  });

  test("基本表示が正しく動作する", async ({ page }) => {
    // ページヘッダーの確認
    await expect(page.getByRole("heading", { name: "記事一覧" })).toBeVisible();
    await expect(page.getByText("5件の記事")).toBeVisible();

    // 記事カードが5件表示されることを確認
    const articleCards = page.locator("article");
    await expect(articleCards).toHaveCount(5);

    // 日時フォーマットの確認（yyyy年MM月dd日 HH:mm形式）
    await expect(
      page.getByText(/\d{4}年\d{2}月\d{2}日 \d{2}:\d{2}/).first()
    ).toBeVisible();

    // 未認証時は編集・削除ボタンが表示されないことを確認
    await expect(page.getByRole("link", { name: "編集" })).not.toBeVisible();
    await expect(page.getByRole("button", { name: "削除" })).not.toBeVisible();

    // 主要な記事タイトルの確認
    await expect(
      page.getByRole("link", { name: "React 19の新機能について" })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "TypeScriptのベストプラクティス" })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "TailwindCSSの便利な使い方" })
    ).toBeVisible();

    // 著者名の確認
    await expect(page.getByText("田中太郎").first()).toBeVisible();
    await expect(page.getByText("佐藤花子").first()).toBeVisible();
    await expect(page.getByText("鈴木一郎").first()).toBeVisible();

    // 「続きを読む」リンクの確認
    await expect(
      page.getByRole("link", { name: "続きを読む →" }).first()
    ).toBeVisible();
  });

  test("空状態が正しく表示される", async ({ page }) => {
    // localStorageに空の記事配列をセット
    await page.evaluate(() => {
      localStorage.setItem("articles", JSON.stringify([]));
    });
    await page.reload();

    // 空状態のメッセージが表示されることを確認
    await expect(page.getByText("まだ記事がありません")).toBeVisible();
    await expect(page.getByText("0件の記事")).toBeVisible();

    // 記事カードが表示されないことを確認
    const articleCards = page.locator("article");
    await expect(articleCards).toHaveCount(0);
  });

  test("記事タイトルクリックで詳細ページへ遷移する", async ({ page }) => {
    // 最初の記事タイトルをクリック
    await page
      .getByRole("link", { name: "React 19の新機能について" })
      .first()
      .click();

    // 詳細ページへ遷移したことを確認
    await expect(page).toHaveURL("/articles/1");
    await expect(
      page.getByRole("heading", { name: "React 19の新機能について" })
    ).toBeVisible();
  });

  test("「続きを読む」リンクで詳細ページへ遷移する", async ({ page }) => {
    // 最初の「続きを読む」リンクをクリック
    await page.getByRole("link", { name: "続きを読む →" }).first().click();

    // 詳細ページへ遷移したことを確認
    await expect(page).toHaveURL("/articles/1");
    await expect(
      page.getByRole("heading", { name: "React 19の新機能について" })
    ).toBeVisible();
  });
});
