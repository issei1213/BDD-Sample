import { render, screen, waitFor, userEvent } from "../../test-utils";
import { ArticleForm } from "./ArticleForm";
import type { CreateArticleInput } from "../../types/article";

describe("ArticleForm", () => {
  const mockOnSubmit = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    mockOnSubmit.mockClear();
    mockOnCancel.mockClear();
  });

  it("フォームを正しくレンダリングする", () => {
    render(<ArticleForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    expect(screen.getByLabelText("タイトル")).toBeInTheDocument();
    expect(screen.getByLabelText("本文")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "投稿" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "キャンセル" })
    ).toBeInTheDocument();
  });

  it("デフォルト値が設定されている場合、フォームに表示される", () => {
    const defaultValues: CreateArticleInput = {
      title: "既存のタイトル",
      content: "既存の本文",
    };

    render(
      <ArticleForm
        defaultValues={defaultValues}
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByLabelText("タイトル")).toHaveValue("既存のタイトル");
    expect(screen.getByLabelText("本文")).toHaveValue("既存の本文");
  });

  it("タイトルが空の場合、バリデーションエラーが表示される", async () => {
    const user = userEvent.setup();

    render(<ArticleForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    // 本文のみ入力
    const contentInput = screen.getByLabelText("本文");
    await user.type(contentInput, "テスト本文");

    // 送信ボタンをクリック
    const submitButton = screen.getByRole("button", { name: "投稿" });
    await user.click(submitButton);

    // エラーメッセージが表示されることを確認
    await waitFor(() => {
      expect(
        screen.getByText("タイトルを入力してください")
      ).toBeInTheDocument();
    });

    // onSubmit が呼ばれないことを確認
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("本文が空の場合、バリデーションエラーが表示される", async () => {
    const user = userEvent.setup();

    render(<ArticleForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    // タイトルのみ入力
    const titleInput = screen.getByLabelText("タイトル");
    await user.type(titleInput, "テストタイトル");

    // 送信ボタンをクリック
    const submitButton = screen.getByRole("button", { name: "投稿" });
    await user.click(submitButton);

    // エラーメッセージが表示されることを確認
    await waitFor(() => {
      expect(screen.getByText("本文を入力してください")).toBeInTheDocument();
    });

    // onSubmit が呼ばれないことを確認
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("タイトルが100文字を超える場合、バリデーションエラーが表示される", async () => {
    const user = userEvent.setup();

    render(<ArticleForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    // 101文字のタイトルを直接設定（userEventのtypeは遅いため）
    const longTitle = "あ".repeat(101);
    const titleInput = screen.getByLabelText("タイトル") as HTMLInputElement;
    await user.click(titleInput);
    titleInput.value = longTitle;
    titleInput.dispatchEvent(new Event("input", { bubbles: true }));

    const contentInput = screen.getByLabelText("本文");
    await user.type(contentInput, "テスト本文");

    // 送信ボタンをクリック
    const submitButton = screen.getByRole("button", { name: "投稿" });
    await user.click(submitButton);

    // エラーメッセージが表示されることを確認
    await waitFor(() => {
      expect(
        screen.getByText("タイトルは100文字以内で入力してください")
      ).toBeInTheDocument();
    });

    // onSubmit が呼ばれないことを確認
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("本文が5000文字を超える場合、バリデーションエラーが表示される", async () => {
    const user = userEvent.setup();

    render(<ArticleForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    const titleInput = screen.getByLabelText("タイトル");
    await user.type(titleInput, "テストタイトル");

    // 5001文字の本文を直接設定（userEventのtypeは遅いため）
    const longContent = "あ".repeat(5001);
    const contentInput = screen.getByLabelText("本文") as HTMLTextAreaElement;
    await user.click(contentInput);
    contentInput.value = longContent;
    contentInput.dispatchEvent(new Event("input", { bubbles: true }));

    // 送信ボタンをクリック
    const submitButton = screen.getByRole("button", { name: "投稿" });
    await user.click(submitButton);

    // エラーメッセージが表示されることを確認
    await waitFor(() => {
      expect(
        screen.getByText("本文は5000文字以内で入力してください")
      ).toBeInTheDocument();
    });

    // onSubmit が呼ばれないことを確認
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("正常な入力の場合、onSubmit が呼ばれる", async () => {
    const user = userEvent.setup();

    render(<ArticleForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    // タイトルと本文を入力
    const titleInput = screen.getByLabelText("タイトル");
    await user.type(titleInput, "テストタイトル");

    const contentInput = screen.getByLabelText("本文");
    await user.type(contentInput, "テスト本文");

    // 送信ボタンをクリック
    const submitButton = screen.getByRole("button", { name: "投稿" });
    await user.click(submitButton);

    // onSubmit が正しいデータで呼ばれることを確認
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        title: "テストタイトル",
        content: "テスト本文",
      });
    });
  });

  it("キャンセルボタンをクリックすると onCancel が呼ばれる", async () => {
    const user = userEvent.setup();

    render(<ArticleForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

    // キャンセルボタンをクリック
    const cancelButton = screen.getByRole("button", { name: "キャンセル" });
    await user.click(cancelButton);

    // onCancel が呼ばれることを確認
    expect(mockOnCancel).toHaveBeenCalledTimes(1);
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("送信中はボタンが無効化される", () => {
    render(
      <ArticleForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        isSubmitting={true}
      />
    );

    const submitButton = screen.getByRole("button", { name: "送信中..." });
    const cancelButton = screen.getByRole("button", { name: "キャンセル" });

    expect(submitButton).toBeDisabled();
    expect(cancelButton).toBeDisabled();
  });

  it("カスタムの送信ラベルが表示される", () => {
    render(
      <ArticleForm
        onSubmit={mockOnSubmit}
        onCancel={mockOnCancel}
        submitLabel="更新"
      />
    );

    expect(screen.getByRole("button", { name: "更新" })).toBeInTheDocument();
  });
});
