import { useParams, Link, useNavigate } from "react-router";
import { useArticles } from "../hooks/useArticles";
import { useAuth } from "../hooks/useAuth";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

export const ArticleDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { getArticleById, deleteArticle } = useArticles();
  const { user } = useAuth();
  const navigate = useNavigate();

  const article = id ? getArticleById(id) : undefined;

  if (!article) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          記事が見つかりません
        </h1>
        <Link
          to="/"
          className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          記事一覧に戻る
        </Link>
      </div>
    );
  }

  const isAuthor = user?.id === article.authorId;
  const formattedDate = format(
    new Date(article.createdAt),
    "yyyy年MM月dd日 HH:mm",
    {
      locale: ja,
    }
  );
  const isUpdated = article.createdAt !== article.updatedAt;
  const formattedUpdateDate = isUpdated
    ? format(new Date(article.updatedAt), "yyyy年MM月dd日 HH:mm", {
        locale: ja,
      })
    : null;

  const handleDelete = () => {
    if (window.confirm("この記事を削除してもよろしいですか?")) {
      deleteArticle(article.id);
      navigate("/");
    }
  };

  return (
    <article className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          to="/"
          className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          ← 記事一覧に戻る
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            {article.title}
          </h1>
          <div className="flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
              <span>{article.authorName}</span>
              <span className="mx-2">•</span>
              <time dateTime={article.createdAt}>{formattedDate}</time>
              {isUpdated && (
                <>
                  <span className="mx-2">•</span>
                  <span>更新: {formattedUpdateDate}</span>
                </>
              )}
            </div>
            {isAuthor && (
              <div className="flex space-x-4">
                <Link
                  to={`/articles/${article.id}/edit`}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
                >
                  編集
                </Link>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
                >
                  削除
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="prose dark:prose-invert max-w-none">
          <div className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
            {article.content}
          </div>
        </div>
      </div>
    </article>
  );
};
