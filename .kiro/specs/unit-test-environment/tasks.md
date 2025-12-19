# Implementation Plan

## 概要

単体テスト環境の構築タスクです。Vitest、React Testing Library、jsdom を統合し、コンポーネント・フック・Context のテストを実行できる環境を整備します。既存コードへの影響を最小限に抑え、開発者が即座にテストを書き始められる状態を目指します。

## タスク一覧

- [ ] 1. テストライブラリの依存関係をインストール

  - Vitest 本体と UI・カバレッジプラグインをインストール
  - React Testing Library とそのエコシステム（dom、jest-dom、user-event）をインストール
  - jsdom 環境をインストール
  - すべて devDependencies に追加
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.4, 2.5_

- [ ] 2. (P) Vitest 設定を vite.config.ts に統合

  - TypeScript 型参照を追加して設定の型安全性を確保
  - globals API を有効化して describe/it/expect をグローバルで使用可能に
  - jsdom 環境を設定
  - setupFiles でグローバルセットアップを指定
  - テストファイルパターン（include/exclude）を定義
  - カバレッジレポート設定（V8 プロバイダー、複数フォーマット）を追加
  - _Requirements: 1.4, 1.5, 1.6, 1.7, 3.1, 3.2, 3.3, 3.4_

- [ ] 3. (P) package.json にテスト実行スクリプトを追加

  - 基本テスト実行コマンドを追加
  - UI モード起動コマンドを追加
  - カバレッジ生成コマンドを追加
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 4. テストユーティリティディレクトリを作成

  - _Requirements: 2.1, 2.3, 2.4, 4.2, 4.3_

- [ ] 5. グローバルテスト環境をセットアップ

  - jest-dom のカスタムマッチャーをインポート
  - 将来的な拡張ポイント（グローバルモック、環境変数）をコメントで準備
  - _Requirements: 2.3, 2.4_

- [ ] 6. カスタム render 関数とテストヘルパーを作成

  - React Testing Library の render をラップするカスタム関数を実装
  - MemoryRouter で自動的にコンポーネントをラップ
  - initialEntries オプションでルーティング制御を可能に
  - Context Provider（AuthContext、ArticleContext）統合の準備
  - React Testing Library のすべてをエクスポート
  - userEvent を再エクスポート
  - _Requirements: 2.1, 4.2, 4.3_

- [ ] 7. (P) ArticleCard コンポーネントのサンプルテストを作成

  - モックデータを定義
  - プロパティ渡しと基本レンダリングを検証
  - タイトル、コンテンツ、日付の表示を確認
  - _Requirements: 5.1_

- [ ] 8. (P) useAuth カスタムフックのサンプルテストを作成

  - renderHook を使用してフックの動作を検証
  - 初期状態と認証状態の変化をテスト
  - login/logout メソッドの動作を確認
  - AuthProvider をラッパーとして使用
  - _Requirements: 5.2_

- [ ] 9. (P) AuthContext Provider のサンプルテストを作成

  - Provider による状態共有を検証
  - Provider 外でのフック使用時のエラーハンドリングを確認
  - localStorage との同期動作をテスト
  - _Requirements: 5.3_

- [ ] 10. (P) ArticleForm バリデーションのサンプルテストを作成

  - フォーム入力とインタラクションをシミュレート
  - React Hook Form + Zod のバリデーション動作を検証
  - 必須フィールド検証とエラーメッセージ表示を確認
  - 正常送信フローをテスト
  - userEvent でユーザー操作を再現
  - _Requirements: 5.4_

- [ ] 11. テスト環境全体の動作を検証
  - 基本コマンドでテストが実行されることを確認
  - UI モードが正常に起動することを確認
  - カバレッジレポートが生成されることを確認
  - watch モードの自動再実行を確認
  - jest-dom マッチャーの型補完が機能することを確認
  - _Requirements: 1.1, 1.2, 1.3, 3.1_

## 実装の進め方

1. **タスク 1-3**: テスト実行環境の基盤を構築（タスク 2, 3 は並列実行可能）
2. **タスク 4-6**: 再利用可能なテストインフラを整備（タスク 4 完了後、5 と 6 は順次実行）
3. **タスク 7-10**: サンプルテストを並行作成（すべて独立して実行可能）
4. **タスク 11**: 全体の統合検証

## 要件カバレッジ

すべての要件が実装タスクにマッピングされています：

- **Requirement 1** (1.1-1.7): タスク 1, 2, 3, 11
- **Requirement 2** (2.1-2.5): タスク 1, 4, 5, 6
- **Requirement 3** (3.1-3.4): タスク 2, 11
- **Requirement 4** (4.1-4.4): タスク 6
- **Requirement 5** (5.1-5.4): タスク 7, 8, 9, 10
