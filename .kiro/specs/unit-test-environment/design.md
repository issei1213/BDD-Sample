# Design Document: Unit Test Environment

## Overview

本設計は、React 19 + TypeScript + Vite プロジェクトに Vitest ベースの単体テスト環境を導入するものです。開発者がコンポーネント、カスタムフック、Context Provider のテストを効率的に作成・実行できる環境を構築します。

**Purpose**: 開発者がコードの品質を継続的に検証し、リグレッションを防止できるテストインフラを提供する。

**Users**: プロジェクトに参加する全開発者が、新機能の実装やバグ修正時にテストを作成・実行する。

**Impact**: 現在テストフレームワークが存在しないプロジェクトに、Vitest、React Testing Library、jsdom 環境、カバレッジツール、サンプルテストを導入する。既存コードには影響を与えず、テスト実行コマンドとサンプルファイルのみを追加する。

### Goals

- Vitest と React Testing Library を統合し、即座にテストを実行可能にする
- pnpm コマンド（test, test:ui, test:coverage）でテストを実行できるようにする
- コンポーネント、カスタムフック、Context のサンプルテストを提供し、学習コストを下げる
- TypeScript strict mode との完全な互換性を確保する

### Non-Goals

- E2E テストやビジュアルリグレッションテストの導入（別機能として扱う）
- CI/CD パイプラインの構築（将来的な拡張として想定）
- 既存コードへのテスト追加（サンプルとガイダンスのみ提供）
- パフォーマンステストや負荷テストの環境構築

## Architecture

### Existing Architecture Analysis

現在のプロジェクトは以下の構造を持つ：

- **ビルドツール**: Vite 6.0.7（React プラグイン有効）
- **状態管理**: Context API + useReducer パターン
- **ルーティング**: React Router 7.11（Lazy loading 使用）
- **フォーム**: React Hook Form + Zod バリデーション
- **TypeScript**: strict mode、any 型禁止

テスト環境は未導入であり、既存アーキテクチャとの統合が必要。Vite の設定を拡張し、既存のプラグインやエイリアス設定をテストでも利用できるようにする。

### Architecture Pattern & Boundary Map

```mermaid
graph TB
    Developer[開発者]

    subgraph TestInfrastructure[テストインフラ層]
        VitestConfig[vitest.config - vite.config.ts統合]
        SetupFiles[setupTests.ts - jest-dom拡張]
        TestUtils[test-utils - カスタムrender]
    end

    subgraph TestExecution[テスト実行層]
        Vitest[Vitest Runner]
        JSDOM[jsdom環境]
        Coverage[Coverage Reporter]
    end

    subgraph TestFiles[テストファイル層]
        ComponentTests[Component Tests]
        HookTests[Hook Tests]
        ContextTests[Context Tests]
        SampleTests[Sample Tests]
    end

    subgraph Application[アプリケーション層]
        Components[React Components]
        Hooks[Custom Hooks]
        Contexts[Context Providers]
    end

    Developer -->|pnpm test| Vitest
    Developer -->|pnpm test:ui| Vitest
    Developer -->|pnpm test:coverage| Vitest

    Vitest --> VitestConfig
    VitestConfig --> SetupFiles
    VitestConfig --> JSDOM

    Vitest --> TestFiles
    TestFiles --> TestUtils
    TestUtils --> JSDOM

    TestFiles -->|テスト対象| Application

    Vitest --> Coverage
```

**Architecture Integration**:

- **選定パターン**: Test Infrastructure Pattern（インフラ層とテストファイル層の分離）
- **ドメイン境界**: テストインフラ（設定・ユーティリティ）とテストファイル（実際のテストコード）を分離し、並行開発を可能にする
- **既存パターン保持**: 機能別レイヤー構成（components, hooks, context）はそのまま維持し、各ディレクトリに対応するテストファイルを配置
- **新規コンポーネント**: Vitest 設定、setupFiles、test-utils のみを新規追加
- **Steering 準拠**: TypeScript strict mode、any 型禁止、明示的な型定義の原則を維持

### Technology Stack

| Layer             | Choice / Version                    | Role in Feature                              | Notes                                     |
| ----------------- | ----------------------------------- | -------------------------------------------- | ----------------------------------------- |
| Testing Framework | Vitest ^2.1.8                       | テストランナー、アサーション、モック機能     | Vite 6.0.7 と互換性あり、Node 22.14 対応  |
| Component Testing | @testing-library/react ^16.1.0      | React コンポーネントのレンダリングとクエリ   | React 19.2 対応版                         |
| DOM Environment   | jsdom ^25.0.1                       | ブラウザ DOM API のシミュレーション          | Vitest の environment: 'jsdom' で自動設定 |
| Custom Matchers   | @testing-library/jest-dom ^6.6.3    | カスタムアサーション（toBeInTheDocument 等） | setupFiles で自動読み込み                 |
| User Interaction  | @testing-library/user-event ^14.5.2 | ユーザーアクションのシミュレーション         | クリック、入力、フォーカス等              |
| Coverage Reporter | @vitest/coverage-v8 ^2.1.8          | コードカバレッジレポート生成                 | V8 エンジンベース、高速                   |
| UI Mode           | @vitest/ui ^2.1.8                   | ブラウザベースのテスト UI                    | pnpm test:ui で起動                       |

**選定理由**:

- **Vitest**: Vite プロジェクトとの完全統合、TypeScript ネイティブサポート、Jest 互換 API
- **React Testing Library**: ユーザー視点のテスト推奨、React 19 対応、広く採用されている標準ツール
- **jsdom**: 軽量な DOM 実装、Node.js 環境で動作、Vitest との統合が容易

詳細な技術選定の背景と代替案は `research.md` を参照。

## System Flows

### テスト実行フロー

```mermaid
sequenceDiagram
    participant Dev as 開発者
    participant CLI as pnpm CLI
    participant Vitest as Vitest Runner
    participant Config as vite.config.ts
    participant Setup as setupTests.ts
    participant Test as Test File
    participant RTL as React Testing Library
    participant JSDOM as jsdom

    Dev->>CLI: pnpm test
    CLI->>Vitest: vitest コマンド実行
    Vitest->>Config: 設定読み込み
    Config-->>Vitest: test config 返却
    Vitest->>Setup: setupFiles 実行
    Setup->>RTL: jest-dom 拡張登録

    loop 各テストファイル
        Vitest->>JSDOM: jsdom 環境初期化
        Vitest->>Test: テストファイル実行
        Test->>RTL: render(Component)
        RTL->>JSDOM: DOM 生成
        Test->>RTL: クエリ実行
        RTL-->>Test: 要素返却
        Test->>Test: アサーション
        Test-->>Vitest: テスト結果
        Vitest->>JSDOM: クリーンアップ
    end

    Vitest-->>CLI: テスト結果集計
    CLI-->>Dev: 結果表示
```

**主要な決定事項**:

- **setupFiles の自動実行**: jest-dom のカスタムマッチャーをグローバルに登録し、各テストファイルでのインポートを不要にする
- **jsdom クリーンアップ**: Vitest の `globals: true` 設定により、afterEach フックで自動クリーンアップが実行される
- **watch モード**: ファイル変更を検知して関連テストのみを再実行し、開発サイクルを高速化

## Requirements Traceability

| Requirement             | Summary                        | Components                          | Interfaces                     | Flows            |
| ----------------------- | ------------------------------ | ----------------------------------- | ------------------------------ | ---------------- |
| 1.1, 1.2, 1.3           | テストコマンド実行             | Vitest Config, package.json scripts | CLI Interface                  | テスト実行フロー |
| 1.4, 1.5, 1.6, 1.7      | Vitest 設定                    | vite.config.ts                      | Vitest Config API              | -                |
| 2.1, 2.2, 2.3, 2.4, 2.5 | React コンポーネントテスト環境 | setupTests.ts, test-utils           | RTL API, jsdom                 | テスト実行フロー |
| 3.1, 3.2, 3.3, 3.4      | テスト実行の効率化             | Vitest Config                       | Vitest Config API              | -                |
| 4.1, 4.2, 4.3, 4.4      | モックとスタブ                 | test-utils, サンプルテスト          | Vitest Mock API, RTL Utilities | -                |
| 5.1, 5.2, 5.3, 5.4      | サンプルテスト                 | Sample Test Files                   | RTL API, Custom Hooks          | -                |

## Components and Interfaces

### Summary Table

| Component     | Domain/Layer        | Intent                                 | Req Coverage     | Key Dependencies (P0/P1)                       | Contracts         |
| ------------- | ------------------- | -------------------------------------- | ---------------- | ---------------------------------------------- | ----------------- |
| Vitest Config | Test Infrastructure | Vitest の設定と Vite 統合              | 1.1-1.7, 3.1-3.4 | Vite (P0), jsdom (P0)                          | Config            |
| Setup Files   | Test Infrastructure | グローバルなテスト環境設定             | 2.3, 2.4         | @testing-library/jest-dom (P0)                 | Setup Script      |
| Test Utils    | Test Infrastructure | カスタム render と再利用可能なヘルパー | 2.1, 4.2, 4.3    | @testing-library/react (P0), React Router (P1) | Utility Functions |
| Sample Tests  | Test Files          | テスト作成のベストプラクティス例       | 5.1-5.4          | Test Utils (P0), Application Code (P0)         | Test Cases        |

### Test Infrastructure

#### Vitest Config

| Field        | Detail                                                  |
| ------------ | ------------------------------------------------------- |
| Intent       | Vite の設定ファイルを拡張して Vitest のテスト環境を構成 |
| Requirements | 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 3.1, 3.2, 3.3, 3.4   |

**Responsibilities & Constraints**

- Vite プラグインやエイリアス設定をテストでも利用可能にする
- jsdom 環境を有効化し、DOM API をテストで使用可能にする
- テストファイルのパターンマッチングを定義する
- globals API を有効化し、describe/it/expect のインポートを不要にする
- カバレッジレポートの出力先と対象を設定する

**Dependencies**

- Inbound: なし（設定ファイルとして最上位）
- Outbound: Vite プラグイン — ビルド時の変換（P0）
- External: Vitest — テストランナー本体（P0）、jsdom — DOM 環境（P0）

**Contracts**: Config [x]

##### Config Interface

```typescript
// vite.config.ts への追加設定
/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test-utils/setupTests.ts"],
    include: ["**/*.test.ts", "**/*.test.tsx", "**/*.spec.ts", "**/*.spec.tsx"],
    exclude: ["node_modules", "dist", ".idea", ".git", ".cache"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: [
        "node_modules/",
        "src/test-utils/",
        "**/*.test.ts",
        "**/*.test.tsx",
        "**/*.spec.ts",
        "**/*.spec.tsx",
      ],
    },
  },
});
```

**設定項目の意図**:

- `globals: true`: describe/it/expect をグローバルで使用可能にする
- `environment: 'jsdom'`: ブラウザ DOM API をシミュレート
- `setupFiles`: テスト実行前に jest-dom を読み込み
- `include/exclude`: テストファイルの検出パターン
- `coverage`: カバレッジレポートの出力設定

**Implementation Notes**

- **Integration**: 既存の `vite.config.ts` に `test` プロパティを追加する形で統合
- **Validation**: TypeScript の型定義（`/// <reference types="vitest/config" />`）で設定ミスを防ぐ
- **Risks**: 将来的に path alias（`@/`）を導入する場合、`resolve.alias` を vite.config.ts に追加するだけで自動的にテストでも有効化される

---

#### Setup Files

| Field        | Detail                                                     |
| ------------ | ---------------------------------------------------------- |
| Intent       | グローバルなテスト環境のセットアップとクリーンアップの設定 |
| Requirements | 2.3, 2.4                                                   |

**Responsibilities & Constraints**

- jest-dom のカスタムマッチャーをグローバルに登録
- すべてのテストファイルで toBeInTheDocument 等のマッチャーを使用可能にする
- テスト実行前に必要な初期化処理を実行

**Dependencies**

- Inbound: Vitest Config — setupFiles から呼び出し（P0）
- Outbound: @testing-library/jest-dom — カスタムマッチャー（P0）
- External: なし

**Contracts**: Setup Script [x]

##### Setup Script Interface

```typescript
// src/test-utils/setupTests.ts
import "@testing-library/jest-dom";

// 将来的な拡張ポイント:
// - グローバルなモック設定
// - テスト環境変数の設定
// - カスタムマッチャーの追加
```

**Implementation Notes**

- **Integration**: 単純なインポート文のみで、jest-dom の副作用（グローバル拡張）を利用
- **Validation**: TypeScript の型定義により、カスタムマッチャーの型補完が有効化される
- **Risks**: なし（標準的なパターン）

---

#### Test Utils

| Field        | Detail                                                 |
| ------------ | ------------------------------------------------------ |
| Intent       | カスタム render 関数と再利用可能なテストヘルパーを提供 |
| Requirements | 2.1, 4.2, 4.3                                          |

**Responsibilities & Constraints**

- Context Provider でコンポーネントをラップするカスタム render 関数を提供
- React Router の MemoryRouter でルーティングをモック
- 再利用可能なテストヘルパー（待機関数、カスタムマッチャー等）を集約
- すべてのテストファイルで共通のインポート元として機能

**Dependencies**

- Inbound: Sample Tests, 将来的なテストファイル — カスタム render の利用（P0）
- Outbound: @testing-library/react — render 関数（P0）、React Router — MemoryRouter（P1）
- External: AuthContext, ArticleContext — テスト用 Provider（P1）

**Contracts**: Utility Functions [x]

##### Utility Functions Interface

```typescript
// src/test-utils/index.ts
import { ReactElement } from "react";
import { render, RenderOptions } from "@testing-library/react";
import { MemoryRouter } from "react-router";

// カスタム render 関数: Context Provider でラップ
interface CustomRenderOptions extends Omit<RenderOptions, "wrapper"> {
  initialEntries?: string[];
}

function customRender(ui: ReactElement, options?: CustomRenderOptions) {
  const { initialEntries = ["/"], ...renderOptions } = options || {};

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <MemoryRouter initialEntries={initialEntries}>
        {/* 必要に応じて AuthProvider, ArticleProvider を追加 */}
        {children}
      </MemoryRouter>
    );
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

// React Testing Library のすべてをエクスポート
export * from "@testing-library/react";
export { customRender as render };

// user-event のエクスポート
export { default as userEvent } from "@testing-library/user-event";
```

**ヘルパー関数の拡張ポイント**:

- `waitForLoadingToFinish`: ローディング状態が終了するまで待機
- `createMockArticle`: テスト用の Article オブジェクトを生成
- `createMockUser`: テスト用の User オブジェクトを生成

**Implementation Notes**

- **Integration**: すべてのテストファイルで `from 'test-utils'` としてインポート
- **Validation**: TypeScript の型定義により、カスタム render の型安全性を確保
- **Risks**: Context Provider が増えた場合、Wrapper の複雑度が上がる可能性（現時点では Auth と Article のみ）

---

### Test Files

#### Sample Tests

| Field        | Detail                                                       |
| ------------ | ------------------------------------------------------------ |
| Intent       | テストの書き方を示す実例を提供し、開発者の学習コストを下げる |
| Requirements | 5.1, 5.2, 5.3, 5.4                                           |

**Responsibilities & Constraints**

- 基本的なコンポーネントテスト（レンダリング、プロパティ、イベント）のサンプル
- カスタムフック（useAuth, useArticles）のテストサンプル
- Context Provider のテストサンプル
- フォームバリデーション（React Hook Form + Zod）のテストサンプル
- 各サンプルはプロジェクトの実際のコードを対象とする

**Dependencies**

- Inbound: 開発者 — サンプルコードの参照（P0）
- Outbound: Test Utils — カスタム render（P0）、Application Code — テスト対象（P0）
- External: @testing-library/react — クエリ・アサーション（P0）、@testing-library/user-event — ユーザーインタラクション（P0）

**Contracts**: Test Cases [x]

##### Test Case Examples

**コンポーネントテストのサンプル構造**:

```typescript
// src/components/ArticleCard/ArticleCard.test.tsx
import { render, screen } from "../../test-utils";
import { ArticleCard } from "./ArticleCard";
import type { Article } from "../../types/article";

describe("ArticleCard", () => {
  const mockArticle: Article = {
    id: "1",
    title: "Test Article",
    content: "Test Content",
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  };

  it("記事のタイトルを表示する", () => {
    render(<ArticleCard article={mockArticle} />);
    expect(screen.getByText("Test Article")).toBeInTheDocument();
  });

  it("記事の内容を表示する", () => {
    render(<ArticleCard article={mockArticle} />);
    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });
});
```

**カスタムフックテストのサンプル構造**:

```typescript
// src/hooks/useAuth.test.ts
import { renderHook, waitFor } from "@testing-library/react";
import { useAuth } from "./useAuth";
import { AuthProvider } from "../context/AuthContext";

describe("useAuth", () => {
  it("初期状態では未認証", () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    expect(result.current.isAuthenticated).toBe(false);
  });

  it("login 後に認証状態になる", async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    await waitFor(() => {
      result.current.login("test@example.com", "password");
    });

    expect(result.current.isAuthenticated).toBe(true);
  });
});
```

**Implementation Notes**

- **Integration**: 各サンプルは対応するコンポーネント/フック/Context のディレクトリに配置
- **Validation**: 実際にテストを実行して動作確認を行う
- **Risks**: サンプルが古くなる可能性があるため、定期的なメンテナンスが必要

## Data Models

このテスト環境導入では、新規のデータモデルは定義しない。既存の型定義（Article, User, AuthState 等）をそのまま使用する。

## Error Handling

### Error Strategy

テスト環境におけるエラーハンドリングは以下のパターンに従う：

1. **テスト失敗の明確な報告**: Vitest のデフォルトレポーターがスタックトレースと差分を表示
2. **非同期エラーのキャッチ**: waitFor や findBy クエリでタイムアウトエラーを適切に処理
3. **モックエラーのシミュレーション**: vi.mock でエラーケースをテスト

### Error Categories and Responses

**テスト設定エラー（セットアップ時）**:

- 設定ミス → TypeScript の型エラーで事前検知
- 依存関係の欠落 → npm install エラーで即座に発覚
- jsdom 環境の問題 → Vitest が自動的に依存関係をインストール

**テスト実行エラー（ランタイム）**:

- コンポーネントのレンダリング失敗 → React のエラーメッセージとスタックトレースを表示
- 要素が見つからない → Testing Library のエラーメッセージが DOM ツリーを表示
- 非同期タイムアウト → waitFor のタイムアウトエラーで原因を特定

**モック・スタブのエラー**:

- モジュールモックの失敗 → Vitest がエラーメッセージを表示
- localStorage のモック不足 → jsdom が自動的に localStorage を提供（追加設定不要）

### Monitoring

- **テスト実行時間**: Vitest が各テストの実行時間を計測し、slowTestThreshold 以上の場合に警告
- **カバレッジ**: `pnpm test:coverage` で HTML レポートを生成し、カバレッジ率を可視化
- **失敗テストの追跡**: Vitest のレポーターが失敗したテストの一覧を表示

## Testing Strategy

### Unit Tests

- **Vitest 設定の検証**: 設定ファイルが正しく読み込まれ、globals API が有効化されていることを確認
- **setupTests の動作確認**: jest-dom のカスタムマッチャーがグローバルに登録されていることを確認
- **カスタム render のテスト**: test-utils の render 関数が Provider を正しくラップすることを確認

### Integration Tests

- **コンポーネントと Context の統合**: ArticleCard が ArticleContext からデータを取得して表示できることを確認
- **フックと Context の統合**: useAuth が AuthContext の状態を正しく返すことを確認
- **フォームとバリデーションの統合**: React Hook Form + Zod のバリデーションが動作することを確認

### Sample Tests (提供するサンプル)

1. **ArticleCard コンポーネント**: プロパティ渡し、レンダリング、条件分岐
2. **useAuth カスタムフック**: 初期状態、login/logout、状態変更
3. **AuthContext Provider**: Provider のラップ、状態の共有、localStorage との同期
4. **ArticleForm バリデーション**: 入力検証、エラーメッセージ、送信処理

## Security Considerations

テスト環境に特有のセキュリティ考慮事項はないが、以下の点に注意：

- **モックデータの取り扱い**: テストで使用するパスワードやトークンは実際の値を使用しない
- **localStorage のクリーンアップ**: テスト後に localStorage をクリアし、テスト間の干渉を防ぐ
- **依存関係の脆弱性**: npm audit でテストライブラリの脆弱性を定期的にチェック

## Performance & Scalability

### Target Metrics

- **テスト実行時間**: 10 ファイル以下で 5 秒以内（watch モード時の再実行）
- **並列実行**: Vitest のデフォルト設定で CPU コア数に応じて並列実行
- **カバレッジ生成**: 100 ファイルで 10 秒以内（V8 カバレッジプロバイダー使用）

### Scaling Approaches

- **ファイル並列実行**: Vitest が自動的に複数ファイルを並列実行
- **テストの分離**: 各テストファイルが独立して実行可能（shared state なし）
- **選択的実行**: watch モードで変更されたファイルに関連するテストのみを実行

### Optimization Techniques

- **jsdom の再利用**: Vitest が jsdom 環境を効率的に再利用
- **トランスフォームキャッシュ**: Vite のトランスフォームキャッシュをテストでも活用
- **カバレッジの最適化**: 不要なファイル（node_modules, test-utils）を除外

## Supporting References

### TypeScript 型定義の詳細

```typescript
// vitest/config への参照を追加することで、以下の型が利用可能になる
declare module "vitest/config" {
  interface UserConfig {
    test?: {
      globals?: boolean;
      environment?: "node" | "jsdom" | "happy-dom" | "edge-runtime";
      setupFiles?: string | string[];
      include?: string[];
      exclude?: string[];
      coverage?: {
        provider?: "v8" | "istanbul";
        reporter?: Array<"text" | "json" | "html" | "lcov">;
        exclude?: string[];
      };
      // ... 他の設定オプション
    };
  }
}
```

### package.json の scripts セクション

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "preview": "vite preview",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest run --coverage"
  }
}
```

### 依存関係の詳細バージョン

```json
{
  "devDependencies": {
    "vitest": "^2.1.8",
    "@vitest/ui": "^2.1.8",
    "@vitest/coverage-v8": "^2.1.8",
    "@testing-library/react": "^16.1.0",
    "@testing-library/dom": "^10.4.0",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/user-event": "^14.5.2",
    "jsdom": "^25.0.1"
  }
}
```

**バージョン選定の根拠**:

- Vitest 2.1.8: 最新安定版、Vite 6.0 対応
- React Testing Library 16.1.0: React 19 対応版
- jsdom 25.0.1: 最新安定版、Node 22 対応
