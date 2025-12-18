import { Link } from "react-router";
import type { Article } from "../../types/article";
import { useAuth } from "../../hooks/useAuth";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

interface ArticleCardProps {
  article: Article;
  onDelete?: (id: string) => void;
}

export const ArticleCard = ({ article, onDelete }: ArticleCardProps) => {
  const { user } = useAuth();
  const isAuthor = user?.id === article.authorId;

  const formattedDate = format(
    new Date(article.createdAt),
    "yyyy年MM月dd日 HH:mm",
    {
      locale: ja,
    }
  );

  const handleDelete = () => {
    if (window.confirm("この記事を削除してもよろしいですか?")) {
      onDelete?.(article.id);
    }
  };

  const excerpt =
    article.content.substring(0, 150) +
    (article.content.length > 150 ? "..." : "");

  return (
    <article className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <Link to={`/articles/${article.id}`}>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                {article.title}
              </h2>
            </Link>
            <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400">
              <span>{article.authorName}</span>
              <span className="mx-2">•</span>
              <time dateTime={article.createdAt}>{formattedDate}</time>
            </div>
          </div>
          {isAuthor && onDelete && (
            <div className="flex space-x-2 ml-4">
              <Link
                to={`/articles/${article.id}/edit`}
                className="px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                編集
              </Link>
              <button
                onClick={handleDelete}
                className="px-3 py-1 text-sm font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
              >
                削除
              </button>
            </div>
          )}
        </div>
        <p className="mt-4 text-gray-600 dark:text-gray-300 whitespace-pre-wrap">
          {excerpt}
        </p>
        <Link
          to={`/articles/${article.id}`}
          className="mt-4 inline-block text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
        >
          続きを読む →
        </Link>
      </div>
    </article>
  );
};
