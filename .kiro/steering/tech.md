# Technology Stack

## Architecture

シングルページアプリケーション (SPA) - Context API による状態管理、ローカルストレージによるデータ永続化

## Core Technologies

- **Language**: TypeScript 5.9 (strict mode)
- **Framework**: React 19.2
- **Runtime**: Node.js (via Vite dev server)
- **Build Tool**: Vite 6.0
- **Routing**: React Router 7.11

## Key Libraries

- **UI Styling**: Tailwind CSS 3.4 (utility-first)
- **Form Handling**: React Hook Form 7.68 + Zod 4.2 (バリデーション)
- **Date Formatting**: date-fns 4.1
- **ID Generation**: nanoid 5.1

## Development Standards

### Type Safety

- TypeScript strict mode 有効
- `any` の使用禁止
- すべてのコンポーネントとフックに型定義

### Code Quality

- ESLint 9.39 (React Hooks, React Refresh プラグイン)
- React Compiler 有効 (パフォーマンス最適化)

### Testing

- テストフレームワーク未導入 (将来的に Vitest 導入を想定)

## Development Environment

### Required Tools

- Node.js 22.14
- pnpm 10.17 (パッケージマネージャー)

### Common Commands

```bash
# Dev: pnpm dev
# Build: pnpm build
# Lint: pnpm lint
# Preview: pnpm preview
```

## Key Technical Decisions

- **Context API 採用**: グローバル状態管理を Context + useReducer で実装（Redux 不要）
- **ローカルストレージ永続化**: バックエンドなしで動作、記事とユーザーセッションを保持
- **Lazy Loading**: ページコンポーネントは dynamic import で遅延読み込み
- **React Compiler**: 最適化ツールとして有効化（ビルド/開発パフォーマンスに影響）
- **Zod バリデーション**: フォーム入力を型安全にスキーマ定義で検証

---

_Document standards and patterns, not every dependency_
