import { lazy } from "react";
import { createBrowserRouter, redirect } from "react-router";
import { Layout } from "../components/Layout/Layout";
import { ErrorPage } from "../pages/ErrorPage";

// Lazy load page components
const ArticleListPage = lazy(() =>
  import("../pages/ArticleListPage").then((module) => ({
    default: module.ArticleListPage,
  }))
);

const LoginPage = lazy(() =>
  import("../pages/LoginPage").then((module) => ({
    default: module.LoginPage,
  }))
);

const ArticleDetailPage = lazy(() =>
  import("../pages/ArticleDetailPage").then((module) => ({
    default: module.ArticleDetailPage,
  }))
);

const ArticleCreatePage = lazy(() =>
  import("../pages/ArticleCreatePage").then((module) => ({
    default: module.ArticleCreatePage,
  }))
);

const ArticleEditPage = lazy(() =>
  import("../pages/ArticleEditPage").then((module) => ({
    default: module.ArticleEditPage,
  }))
);

// Auth loader - checks if user is authenticated
const protectedLoader = () => {
  const userId = localStorage.getItem("userId");
  if (!userId) {
    return redirect("/login");
  }
  return null;
};

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <ArticleListPage />,
      },
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        path: "articles/:id",
        element: <ArticleDetailPage />,
      },
      {
        path: "articles/new",
        element: <ArticleCreatePage />,
        loader: protectedLoader,
      },
      {
        path: "articles/:id/edit",
        element: <ArticleEditPage />,
        loader: protectedLoader,
      },
    ],
  },
]);
