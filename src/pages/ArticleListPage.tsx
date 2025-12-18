import { useArticles } from "../hooks/useArticles";
import { ArticleCard } from "../components/ArticleCard/ArticleCard";

export const ArticleListPage = () => {
  const { articles, deleteArticle } = useArticles();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          記事一覧
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {articles.length}件の記事
        </p>
      </div>
      {articles.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            まだ記事がありません
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onDelete={deleteArticle}
            />
          ))}
        </div>
      )}
    </div>
  );
};
