export default {
  requireModule: ["tsx"],
  // ステップ定義、サポートコード、フックを読み込み
  require: ["e2e/step-definitions/**/*.steps.ts", "e2e/supports/**/*.ts"],
  // フィーチャーファイルのパス
  paths: ["e2e/features/**/*.feature"],
  // 出力フォーマット
  format: [
    "progress",
    "html:e2e/reports/cucumber-report.html",
    "json:e2e/reports/cucumber-report.json",
  ],
  publishQuiet: true,
  timeout: 30000,
  // 並列実行（オプション）
  parallel: 2,
};
