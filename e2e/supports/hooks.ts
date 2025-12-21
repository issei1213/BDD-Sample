import { Before, After } from "@cucumber/cucumber";
import { CustomWorld } from "./world";

/**
 * 各シナリオの前にブラウザを初期化
 */
Before(async function (this: CustomWorld) {
  await this.init();
});

/**
 * 各シナリオの後にブラウザをクリーンアップ
 */
After(async function (this: CustomWorld) {
  await this.cleanup();
});
