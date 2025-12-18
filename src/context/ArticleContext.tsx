import { createContext, useReducer, useEffect, type ReactNode } from "react";
import type {
  Article,
  CreateArticleInput,
  UpdateArticleInput,
} from "../types/article";
import { mockArticles } from "../mocks/articles";
import { nanoid } from "nanoid";

interface ArticleState {
  articles: Article[];
}

type ArticleAction =
  | { type: "SET_ARTICLES"; payload: Article[] }
  | { type: "ADD_ARTICLE"; payload: Article }
  | { type: "UPDATE_ARTICLE"; payload: { id: string; article: Article } }
  | { type: "DELETE_ARTICLE"; payload: string };

const initialState: ArticleState = {
  articles: [],
};

const articleReducer = (
  state: ArticleState,
  action: ArticleAction
): ArticleState => {
  switch (action.type) {
    case "SET_ARTICLES":
      return {
        ...state,
        articles: action.payload,
      };
    case "ADD_ARTICLE":
      return {
        ...state,
        articles: [action.payload, ...state.articles],
      };
    case "UPDATE_ARTICLE":
      return {
        ...state,
        articles: state.articles.map((article) =>
          article.id === action.payload.id ? action.payload.article : article
        ),
      };
    case "DELETE_ARTICLE":
      return {
        ...state,
        articles: state.articles.filter(
          (article) => article.id !== action.payload
        ),
      };
    default:
      return state;
  }
};

interface ArticleContextType extends ArticleState {
  createArticle: (
    input: CreateArticleInput,
    authorId: string,
    authorName: string
  ) => Article;
  updateArticle: (id: string, input: UpdateArticleInput) => void;
  deleteArticle: (id: string) => void;
  getArticleById: (id: string) => Article | undefined;
}

export const ArticleContext = createContext<ArticleContextType | undefined>(
  undefined
);

interface ArticleProviderProps {
  children: ReactNode;
}

const STORAGE_KEY = "articles";

export const ArticleProvider = ({ children }: ArticleProviderProps) => {
  const [state, dispatch] = useReducer(articleReducer, initialState);

  // Initialize articles from localStorage or use mock data
  useEffect(() => {
    const storedArticles = localStorage.getItem(STORAGE_KEY);
    if (storedArticles) {
      try {
        const articles = JSON.parse(storedArticles);
        dispatch({ type: "SET_ARTICLES", payload: articles });
      } catch {
        dispatch({ type: "SET_ARTICLES", payload: mockArticles });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mockArticles));
      }
    } else {
      dispatch({ type: "SET_ARTICLES", payload: mockArticles });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mockArticles));
    }
  }, []);

  // Sync to localStorage whenever articles change
  useEffect(() => {
    if (state.articles.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.articles));
    }
  }, [state.articles]);

  const createArticle = (
    input: CreateArticleInput,
    authorId: string,
    authorName: string
  ): Article => {
    const now = new Date().toISOString();
    const newArticle: Article = {
      id: nanoid(),
      title: input.title,
      content: input.content,
      authorId,
      authorName,
      createdAt: now,
      updatedAt: now,
    };
    dispatch({ type: "ADD_ARTICLE", payload: newArticle });
    return newArticle;
  };

  const updateArticle = (id: string, input: UpdateArticleInput) => {
    const article = state.articles.find((a) => a.id === id);
    if (article) {
      const updatedArticle: Article = {
        ...article,
        title: input.title,
        content: input.content,
        updatedAt: new Date().toISOString(),
      };
      dispatch({
        type: "UPDATE_ARTICLE",
        payload: { id, article: updatedArticle },
      });
    }
  };

  const deleteArticle = (id: string) => {
    dispatch({ type: "DELETE_ARTICLE", payload: id });
  };

  const getArticleById = (id: string): Article | undefined => {
    return state.articles.find((article) => article.id === id);
  };

  return (
    <ArticleContext.Provider
      value={{
        ...state,
        createArticle,
        updateArticle,
        deleteArticle,
        getArticleById,
      }}
    >
      {children}
    </ArticleContext.Provider>
  );
};
