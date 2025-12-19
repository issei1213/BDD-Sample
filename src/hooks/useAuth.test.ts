import { renderHook, waitFor } from "../test-utils";
import { useAuth } from "./useAuth";
import { AuthProvider } from "../context/AuthContext";

describe("useAuth", () => {
  beforeEach(() => {
    // 各テスト前に localStorage をクリア
    localStorage.clear();
  });

  it("初期状態では未認証", async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    // isLoading が false になるのを待つ
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it("login 後に認証状態になる", async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    // 初期化が完了するのを待つ
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // ログイン実行
    await waitFor(() => {
      result.current.login("1");
      expect(result.current.isAuthenticated).toBe(true);
    });

    expect(result.current.user).not.toBeNull();
    expect(result.current.user?.id).toBe("1");
  });

  it("logout 後に未認証状態になる", async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    // 初期化が完了するのを待つ
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    // ログイン
    await waitFor(() => {
      result.current.login("1");
      expect(result.current.isAuthenticated).toBe(true);
    });

    // ログアウト
    await waitFor(() => {
      result.current.logout();
      expect(result.current.isAuthenticated).toBe(false);
    });

    expect(result.current.user).toBeNull();
  });

  it("localStorage に保存されたセッションを復元する", async () => {
    // localStorage に事前にユーザーIDを設定
    localStorage.setItem("userId", "1");

    const { result } = renderHook(() => useAuth(), {
      wrapper: AuthProvider,
    });

    // 初期化が完了して認証状態になるのを待つ
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user?.id).toBe("1");
  });

  it("Provider 外で使用するとエラーをスローする", () => {
    // エラーをキャッチするために console.error をモック
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    expect(() => {
      renderHook(() => useAuth());
    }).toThrow("useAuth must be used within an AuthProvider");

    consoleError.mockRestore();
  });
});
