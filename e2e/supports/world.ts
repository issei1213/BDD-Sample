import { World, IWorldOptions, setWorldConstructor } from "@cucumber/cucumber";
import { Browser, BrowserContext, Page, chromium } from "@playwright/test";

export class CustomWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page: Page = {} as Page; // 初期化はinitで実行されるので、非nullアサーションをテストケース側でつけないでいいような対策
  localhost = "http://localhost:9999" as const;

  constructor(options: IWorldOptions) {
    super(options);
  }

  // 初期化処理
  async init() {
    this.browser = await chromium.launch({ headless: true });
    this.context = await this.browser.newContext();
    this.page = await this.context.newPage();
  }

  // クリーンアップ処理
  async cleanup() {
    await this.page?.close();
    await this.context?.close();
    await this.browser?.close();
  }
}

setWorldConstructor(CustomWorld);
