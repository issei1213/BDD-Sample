import { render, screen } from "../../test-utils";
import { ArticleCard } from "./ArticleCard";
import type { Article } from "../../types/article";
import { AuthProvider } from "../../context/AuthContext";

describe("ArticleCard", () => {
  const mockArticle: Article = {
    id: "1",
    title: "Test Article",
    content: "Test Content",
    authorId: "user1",
    authorName: "Test Author",
    createdAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
  };

  it("記事のタイトルを表示する", () => {
    render(
      <AuthProvider>
        <ArticleCard article={mockArticle} />
      </AuthProvider>
    );
    expect(screen.getByText("Test Article")).toBeInTheDocument();
  });

  it("記事の内容を表示する", () => {
    render(
      <AuthProvider>
        <ArticleCard article={mockArticle} />
      </AuthProvider>
    );
    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("記事の著者名を表示する", () => {
    render(
      <AuthProvider>
        <ArticleCard article={mockArticle} />
      </AuthProvider>
    );
    expect(screen.getByText("Test Author")).toBeInTheDocument();
  });

  it("記事の日付を表示する", () => {
    render(
      <AuthProvider>
        <ArticleCard article={mockArticle} />
      </AuthProvider>
    );
    // date-fns の ja ロケールでフォーマットされた日付が表示される
    expect(screen.getByText("2024年01月01日 09:00")).toBeInTheDocument();
  });
});
