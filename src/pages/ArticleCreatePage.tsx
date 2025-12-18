import { useState } from "react";
import { useNavigate } from "react-router";
import { useArticles } from "../hooks/useArticles";
import { useAuth } from "../hooks/useAuth";
import { ArticleForm } from "../components/ArticleForm/ArticleForm";
import type { CreateArticleInput } from "../types/article";

export const ArticleCreatePage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { createArticle } = useArticles();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (data: CreateArticleInput) => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      const newArticle = createArticle(data, user.id, user.name);
      navigate(`/articles/${newArticle.id}`);
    } catch (error) {
      console.error("Failed to create article:", error);
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        記事を投稿
      </h1>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
        <ArticleForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
          submitLabel="投稿する"
        />
      </div>
    </div>
  );
};
