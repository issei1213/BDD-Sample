import type { ReactNode } from "react";
import { AuthProvider } from "./context/AuthContext";
import { ArticleProvider } from "./context/ArticleContext";

interface AppProps {
  children: ReactNode;
}

function App({ children }: AppProps) {
  return (
    <AuthProvider>
      <ArticleProvider>{children}</ArticleProvider>
    </AuthProvider>
  );
}

export default App;
