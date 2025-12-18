import type { Article } from "../types/article";

export const mockArticles: Article[] = [
  {
    id: "1",
    title: "React 19の新機能について",
    content: `React 19がリリースされ、多くの新機能が追加されました。

## 主な新機能

### 1. React Compiler
React Compilerは、コンポーネントを自動的に最適化し、手動でのメモ化が不要になります。

### 2. Actions
フォームの送信やデータの更新を簡単に処理できる新しいAPI。

### 3. Document Metadata
titleやmetaタグを直接コンポーネント内で管理できるようになりました。

これらの機能により、開発者はより効率的にアプリケーションを構築できるようになります。`,
    authorId: "1",
    authorName: "田中太郎",
    createdAt: "2025-12-15T10:00:00Z",
    updatedAt: "2025-12-15T10:00:00Z",
  },
  {
    id: "2",
    title: "TypeScriptのベストプラクティス",
    content: `TypeScriptを使用する際のベストプラクティスをまとめました。

## 型定義

- interfaceとtypeの使い分け
- Genericsの活用
- Union Typesの適切な使用

## コーディングスタイル

- 明示的な型アノテーション
- strictモードの有効化
- ESLintとPrettierの導入

これらを意識することで、より保守性の高いコードが書けます。`,
    authorId: "2",
    authorName: "佐藤花子",
    createdAt: "2025-12-14T14:30:00Z",
    updatedAt: "2025-12-14T14:30:00Z",
  },
  {
    id: "3",
    title: "TailwindCSSの便利な使い方",
    content: `TailwindCSSを使った効率的なスタイリング方法を紹介します。

## ユーティリティファースト

TailwindCSSはユーティリティファーストのアプローチを採用しています。

## カスタマイズ

- @themeディレクティブでカスタムテーマを定義
- dark:プレフィックスでダークモード対応
- @layerでカスタムスタイルを追加

## パフォーマンス

未使用のスタイルは自動的に削除されるため、ファイルサイズを最小限に抑えられます。`,
    authorId: "1",
    authorName: "田中太郎",
    createdAt: "2025-12-13T09:15:00Z",
    updatedAt: "2025-12-13T09:15:00Z",
  },
  {
    id: "4",
    title: "Viteを使った高速な開発環境",
    content: `Viteは次世代のフロントエンド開発ツールです。

## 高速な起動

- ESMベースの開発サーバー
- オンデマンドコンパイル
- HMR（Hot Module Replacement）

## プラグインシステム

豊富なプラグインエコシステムにより、様々なフレームワークやライブラリに対応。

## 本番ビルド

Rollupを使用した最適化されたビルド出力を生成します。`,
    authorId: "3",
    authorName: "鈴木一郎",
    createdAt: "2025-12-12T16:45:00Z",
    updatedAt: "2025-12-12T16:45:00Z",
  },
  {
    id: "5",
    title: "React Hooksの活用方法",
    content: `React Hooksを効果的に使用するためのガイドです。

## 基本的なHooks

- useState: 状態管理
- useEffect: 副作用の処理
- useContext: コンテキストの利用

## カスタムHooks

再利用可能なロジックをカスタムHooksとして抽出することで、コードの保守性が向上します。

## パフォーマンス最適化

- useMemo: 値のメモ化
- useCallback: 関数のメモ化
- React.memo: コンポーネントのメモ化

適切に使用することで、不必要な再レンダリングを防ぎます。`,
    authorId: "2",
    authorName: "佐藤花子",
    createdAt: "2025-12-11T11:20:00Z",
    updatedAt: "2025-12-11T11:20:00Z",
  },
];
