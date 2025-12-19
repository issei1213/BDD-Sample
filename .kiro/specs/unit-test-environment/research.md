# Research & Design Decisions

## Summary

- **Feature**: `unit-test-environment`
- **Discovery Scope**: 新機能（New Feature / Greenfield）
- **Key Findings**:
  - Vitest は Vite ベースのプロジェクトと完全に統合され、設定の重複を最小限に抑えられる
  - React Testing Library + jsdom 環境で React 19 のコンポーネントテストが可能
  - globals オプションで describe/it/expect のインポートを省略でき、Jest ライクな体験を提供できる

## Research Log

### Vitest フレームワークの選定

- **Context**: React 19 + TypeScript + Vite プロジェクトに適したテストフレームワークの選定
- **Sources Consulted**:
  - https://vitest.dev/guide/
  - https://vitest.dev/config/
  - プロジェクト steering context (tech.md)
- **Findings**:
  - Vitest は Vite プロジェクトと設定を共有できるため、既存の `vite.config.ts` を拡張可能
  - TypeScript サポートがネイティブで、追加の変換設定が不要
  - Jest 互換の API を提供し、学習コストが低い
  - watch モード、UI モード、カバレッジレポートが組み込み
  - Vite >=6.0.0, Node >=20.0.0 が必要（現プロジェクトは Vite 6.0.7, Node 22.14 で要件を満たす）
- **Implications**:
  - 既存の Vite 設定を活かせるため、導入コストが最小限
  - Jest からの移行パスが明確で、エコシステムの知見を活用可能

### React Testing Library の統合

- **Context**: React コンポーネントの単体テスト環境の構築方法
- **Sources Consulted**:
  - https://testing-library.com/docs/react-testing-library/intro/
  - https://testing-library.com/docs/react-testing-library/setup/
- **Findings**:
  - `@testing-library/react` と `@testing-library/dom` をインストール
  - TypeScript では `@types/react` と `@types/react-dom` も必要（既にプロジェクトに導入済み）
  - Vitest では `globals: true` 設定で自動クリーンアップが有効化される
  - jsdom 環境が必要（`environment: 'jsdom'` 設定）
  - `@testing-library/jest-dom` でカスタムマッチャー（toBeInTheDocument 等）を追加可能
  - `@testing-library/user-event` でユーザーインタラクションをシミュレート
- **Implications**:
  - Vitest の設定ファイルに `test.globals` と `test.environment` を追加
  - setupFiles で jest-dom のカスタムマッチャーを自動的にインポート

### テスト設定の統合パターン

- **Context**: Vite と Vitest の設定を統合する最適な方法
- **Sources Consulted**: Vitest 公式ドキュメント（Configuration）
- **Findings**:
  - `vite.config.ts` に `/// <reference types="vitest/config" />` を追加して型定義を取得
  - `test` プロパティに Vitest の設定を記述
  - 既存の Vite プラグインやエイリアス設定がテストでも自動的に有効
  - 別ファイル（`vitest.config.ts`）も可能だが、設定の重複を避けるため同一ファイルを推奨
- **Implications**:
  - `vite.config.ts` を拡張して Vitest 設定を追加する方式を採用
  - path alias は将来的な導入に備えて設定テンプレートに含める

### モックとスタブの戦略

- **Context**: localStorage、React Router、Context API のモック化アプローチ
- **Sources Consulted**: プロジェクト構造（structure.md, tech.md）
- **Findings**:
  - localStorage: Vitest の `vi.stubGlobal()` または jsdom の実装をそのまま使用
  - React Router: `MemoryRouter` や `createMemoryRouter` を使用してテスト環境を構築
  - Context API: カスタム render 関数で Provider をラップする標準パターンを使用
  - Vitest の `vi.mock()` でモジュールモックが可能
- **Implications**:
  - テストユーティリティファイル（`src/test-utils/`）を作成し、カスタム render 関数を提供
  - サンプルテストでモックパターンを実例として提供

## Architecture Pattern Evaluation

このプロジェクトは既存のアーキテクチャパターン（コンポーネント・フック・Context 分離）を維持し、テストインフラを追加する形で構成します。

| Option       | Description                                           | Strengths                                                       | Risks / Limitations                           | Notes                             |
| ------------ | ----------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------- | --------------------------------- |
| Vitest + RTL | Vite 統合テストフレームワーク + React Testing Library | 既存 Vite 設定を再利用、TypeScript ネイティブサポート、高速実行 | 比較的新しいツール（Jest より実績少）         | Vite プロジェクトの標準的な選択肢 |
| Jest + RTL   | Jest テストフレームワーク + React Testing Library     | 成熟したエコシステム、豊富なドキュメント                        | Vite との統合に追加設定が必要、実行速度が遅い | Vite プロジェクトでは非推奨       |

**選定**: Vitest + React Testing Library

- **理由**: Vite ベースプロジェクトとの完全な統合、TypeScript サポート、高速実行、Jest 互換 API

## Design Decisions

### Decision: Vite 設定ファイルへの統合

- **Context**: テスト設定を独立したファイルにするか、既存の `vite.config.ts` に統合するか
- **Alternatives Considered**:
  1. `vitest.config.ts` を別途作成（分離）
  2. `vite.config.ts` に統合（共存）
- **Selected Approach**: `vite.config.ts` に統合
- **Rationale**:
  - 設定の重複を避けられる
  - Vite のプラグインやエイリアス設定がテストで自動的に利用可能
  - Vitest 公式ドキュメントでも推奨されている
- **Trade-offs**:
  - 利点: 設定ファイルが 1 つで管理しやすい、DRY 原則に沿う
  - 欠点: テスト固有の設定が増えた場合、ファイルが肥大化する可能性（現時点では問題なし）
- **Follow-up**: 将来的にテスト設定が複雑化した場合は分離を検討

### Decision: globals API の有効化

- **Context**: テストファイルで `describe`, `it`, `expect` を毎回インポートするか、グローバル化するか
- **Alternatives Considered**:
  1. 明示的インポート（`import { describe, it, expect } from 'vitest'`）
  2. globals 有効化（インポート不要）
- **Selected Approach**: globals 有効化
- **Rationale**:
  - Jest ユーザーにとって馴染みのある体験
  - テストファイルのボイラープレートを削減
  - TypeScript の型定義も自動的に有効化される
- **Trade-offs**:
  - 利点: コード量削減、開発体験向上
  - 欠点: グローバル変数への依存（モジュール境界が不明確）
- **Follow-up**: なし

### Decision: サンプルテストの提供範囲

- **Context**: どのレベルのサンプルテストを提供するか
- **Alternatives Considered**:
  1. 最小限のサンプル（1-2 ファイル）
  2. 包括的なサンプル（コンポーネント、フック、Context、フォーム）
- **Selected Approach**: 包括的なサンプル
- **Rationale**:
  - 開発者がベストプラクティスを学べる
  - プロジェクト固有のパターン（Context API、React Hook Form + Zod）をカバー
  - テスト導入の心理的障壁を下げる
- **Trade-offs**:
  - 利点: 学習曲線の低減、即座にテスト作成を開始可能
  - 欠点: 初期実装コストがやや増加
- **Follow-up**: 実装後にフィードバックを収集し、必要に応じてサンプルを追加

## Risks & Mitigations

- **Risk 1**: Vitest が Jest ほど成熟していないため、エッジケースで問題が発生する可能性 — Vitest は活発に開発されており、Vue や Vite エコシステムで広く採用されているため、コミュニティサポートは充実している
- **Risk 2**: React 19 の新機能（React Compiler 等）がテスト環境で正しく動作しない可能性 — React Testing Library は React 19 と互換性があり、公式サンプルも提供されている
- **Risk 3**: 既存コードのテストカバレッジがゼロのため、どこから始めるべきか不明確 — サンプルテストで優先度の高い領域（Auth, Article CRUD）を示し、段階的にカバレッジを拡大するアプローチを推奨

## References

- [Vitest Getting Started](https://vitest.dev/guide/) — Vitest の基本概念とセットアップ
- [Vitest Configuration](https://vitest.dev/config/) — 設定オプションの完全なリファレンス
- [React Testing Library Setup](https://testing-library.com/docs/react-testing-library/setup/) — RTL と Vitest の統合方法
- [React Testing Library Intro](https://testing-library.com/docs/react-testing-library/intro/) — RTL の哲学と基本的な使い方
