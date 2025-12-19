# Project Structure

## Organization Philosophy

**機能別レイヤー構成** - コンポーネント、ページ、ビジネスロジック（Context/Hooks）、型定義を明確に分離

## Directory Patterns

### Pages (`/src/pages/`)

**Purpose**: ルートに対応するページコンポーネント  
**Example**: `ArticleListPage.tsx`, `ArticleDetailPage.tsx`  
**Naming**: `{Feature}{Action}Page.tsx` (PascalCase)

### Components (`/src/components/`)

**Purpose**: 再利用可能な UI コンポーネント  
**Structure**: コンポーネント単位でディレクトリを作成し、同名ファイルを配置  
**Example**: `ArticleCard/ArticleCard.tsx`, `Layout/Layout.tsx`

### Context (`/src/context/`)

**Purpose**: グローバル状態管理 (Context API + useReducer)  
**Example**: `AuthContext.tsx`, `ArticleContext.tsx`  
**Pattern**: Provider コンポーネント + 型定義 + reducer を 1 ファイルに集約

### Hooks (`/src/hooks/`)

**Purpose**: カスタムフック - Context の消費とビジネスロジックの抽象化  
**Example**: `useAuth.ts`, `useArticles.ts`  
**Pattern**: `use{Feature}.ts` 命名、Context へのアクセスを隠蔽

### Types (`/src/types/`)

**Purpose**: TypeScript 型定義とインターフェース  
**Example**: `article.ts`, `auth.ts`  
**Pattern**: 機能単位で型を分離、エクスポートは named export

### Mocks (`/src/mocks/`)

**Purpose**: 開発用モックデータ  
**Example**: `articles.ts`, `users.ts`  
**Pattern**: エクスポートされた配列やオブジェクト

### Router (`/src/router/`)

**Purpose**: ルーティング定義  
**Example**: `index.tsx` (React Router の設定)  
**Pattern**: Lazy load と loader 関数を統合

## Naming Conventions

- **Files**: PascalCase for components (`ArticleCard.tsx`), camelCase for hooks/utils (`useAuth.ts`)
- **Components**: PascalCase, named export (`export const ArticleCard`)
- **Functions/Hooks**: camelCase (`createArticle`, `useArticles`)
- **Types/Interfaces**: PascalCase (`Article`, `AuthState`)

## Import Organization

```typescript
// External libraries
import { useState } from "react";
import { useNavigate } from "react-router";

// Internal modules (relative paths)
import { useAuth } from "../hooks/useAuth";
import type { Article } from "../types/article";
```

**Path Aliases**: 未設定（すべて相対パス `../` を使用）

## Code Organization Principles

- **単方向依存**: Pages → Components → Hooks → Context → Types
- **Provider 構成**: App.tsx で複数 Context を入れ子にしてラップ
- **認証保護**: React Router の `loader` 関数で認証チェックとリダイレクト
- **状態の永続化**: Context の useEffect で localStorage と同期
- **型の再利用**: Input 型（CreateXXX, UpdateXXX）を定義して Form と Context で共有

---

_Document patterns, not file trees. New files following patterns shouldn't require updates_
