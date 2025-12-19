import { render, screen, waitFor } from "../test-utils";
import { AuthProvider, AuthContext } from "./AuthContext";
import { useContext } from "react";

// テスト用のコンシューマーコンポーネント
const TestConsumer = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return (
    <div>
      <div data-testid="auth-status">
        {context.isAuthenticated ? "認証済み" : "未認証"}
      </div>
      <div data-testid="loading-status">
        {context.isLoading ? "読み込み中" : "読み込み完了"}
      </div>
      {context.user && <div data-testid="user-id">{context.user.id}</div>}
      {context.user && <div data-testid="user-name">{context.user.name}</div>}
      <button onClick={() => context.login("1")}>ログイン</button>
      <button onClick={() => context.logout()}>ログアウト</button>
    </div>
  );
};

describe("AuthContext", () => {
  beforeEach(() => {
    // 各テスト前に localStorage をクリア
    localStorage.clear();
  });

  it("Provider による状態共有を検証 - 初期状態は未認証", async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    // 初期化が完了するのを待つ
    await waitFor(() => {
      expect(screen.getByTestId("loading-status")).toHaveTextContent(
        "読み込み完了"
      );
    });

    expect(screen.getByTestId("auth-status")).toHaveTextContent("未認証");
  });

  it("Provider による状態共有を検証 - ログイン後に認証状態になる", async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    // 初期化が完了するのを待つ
    await waitFor(() => {
      expect(screen.getByTestId("loading-status")).toHaveTextContent(
        "読み込み完了"
      );
    });

    // ログインボタンをクリック
    const loginButton = screen.getByText("ログイン");
    loginButton.click();

    // 認証状態になることを確認
    await waitFor(() => {
      expect(screen.getByTestId("auth-status")).toHaveTextContent("認証済み");
    });

    expect(screen.getByTestId("user-id")).toHaveTextContent("1");
    expect(screen.getByTestId("user-name")).toHaveTextContent("田中太郎");
  });

  it("Provider による状態共有を検証 - ログアウト後に未認証状態になる", async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    // 初期化が完了するのを待つ
    await waitFor(() => {
      expect(screen.getByTestId("loading-status")).toHaveTextContent(
        "読み込み完了"
      );
    });

    // ログイン
    const loginButton = screen.getByText("ログイン");
    loginButton.click();

    await waitFor(() => {
      expect(screen.getByTestId("auth-status")).toHaveTextContent("認証済み");
    });

    // ログアウト
    const logoutButton = screen.getByText("ログアウト");
    logoutButton.click();

    // 未認証状態になることを確認
    await waitFor(() => {
      expect(screen.getByTestId("auth-status")).toHaveTextContent("未認証");
    });
  });

  it("Provider 外での使用時のエラーハンドリング", () => {
    // Provider なしでコンシューマーをレンダリング
    // エラーをキャッチするために console.error をモック
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(<TestConsumer />);
    }).toThrow("useAuth must be used within an AuthProvider");

    consoleError.mockRestore();
  });

  it("localStorage との同期 - 保存されたセッションを復元する", async () => {
    // localStorage に事前にユーザーIDを設定
    localStorage.setItem("userId", "2");

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    // 初期化が完了して認証状態になるのを待つ
    await waitFor(() => {
      expect(screen.getByTestId("loading-status")).toHaveTextContent(
        "読み込み完了"
      );
    });

    expect(screen.getByTestId("auth-status")).toHaveTextContent("認証済み");
    expect(screen.getByTestId("user-id")).toHaveTextContent("2");
    expect(screen.getByTestId("user-name")).toHaveTextContent("佐藤花子");
  });

  it("localStorage との同期 - ログイン時に localStorage に保存", async () => {
    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    // 初期化が完了するのを待つ
    await waitFor(() => {
      expect(screen.getByTestId("loading-status")).toHaveTextContent(
        "読み込み完了"
      );
    });

    // ログイン
    const loginButton = screen.getByText("ログイン");
    loginButton.click();

    await waitFor(() => {
      expect(screen.getByTestId("auth-status")).toHaveTextContent("認証済み");
    });

    // localStorage に保存されていることを確認
    expect(localStorage.getItem("userId")).toBe("1");
  });

  it("localStorage との同期 - ログアウト時に localStorage から削除", async () => {
    // 事前に localStorage に設定
    localStorage.setItem("userId", "1");

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    // 初期化が完了するのを待つ
    await waitFor(() => {
      expect(screen.getByTestId("loading-status")).toHaveTextContent(
        "読み込み完了"
      );
    });

    // ログアウト
    const logoutButton = screen.getByText("ログアウト");
    logoutButton.click();

    await waitFor(() => {
      expect(screen.getByTestId("auth-status")).toHaveTextContent("未認証");
    });

    // localStorage から削除されていることを確認
    expect(localStorage.getItem("userId")).toBeNull();
  });

  it("localStorage との同期 - 無効なユーザーIDの場合は未認証", async () => {
    // 存在しないユーザーIDを設定
    localStorage.setItem("userId", "invalid-id");

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    // 初期化が完了するのを待つ
    await waitFor(() => {
      expect(screen.getByTestId("loading-status")).toHaveTextContent(
        "読み込み完了"
      );
    });

    // 未認証状態であることを確認
    expect(screen.getByTestId("auth-status")).toHaveTextContent("未認証");
  });
});
