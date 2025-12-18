import { useState } from "react";
import { useParams, useNavigate, Navigate } from "react-router";
import { useArticles } from "../hooks/useArticles";
import { useAuth } from "../hooks/useAuth";
import { ArticleForm } from "../components/ArticleForm/ArticleForm";
import type { CreateArticleInput } from "../types/article";

export const ArticleEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { getArticleById, updateArticle } = useArticles();
  const { user } = useAuth();
  const navigate = useNavigate();

  const article = id ? getArticleById(id) : undefined;

  // Authorization check: Only the author can edit
  if (article && user?.id !== article.authorId) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          この記事を編集する権限がありません
        </h1>
        <button
          onClick={() => navigate(`/articles/${article.id}`)}
          className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          記事に戻る
        </button>
      </div>
    );
  }

  if (!article) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = (data: CreateArticleInput) => {
    if (!id) return;

    setIsSubmitting(true);
    try {
      updateArticle(id, data);
      navigate(`/articles/${id}`);
    } catch (error) {
      console.error("Failed to update article:", error);
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate(`/articles/${id}`);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        記事を編集
      </h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
        <ArticleForm
          defaultValues={{
            title: article.title,
            content: article.content,
          }}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
          submitLabel="更新する"
        />
      </div>
    </div>
  );
};
