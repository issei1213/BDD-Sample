export interface Article {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateArticleInput {
  title: string;
  content: string;
}

export interface UpdateArticleInput {
  title: string;
  content: string;
}
