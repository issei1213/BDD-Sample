import { Link, useRouteError, isRouteErrorResponse } from "react-router";

export const ErrorPage = () => {
  const error = useRouteError();

  let errorMessage: string;
  let errorStatus: number | undefined;

  if (isRouteErrorResponse(error)) {
    errorMessage =
      error.statusText || error.data?.message || "An error occurred";
    errorStatus = error.status;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  } else if (typeof error === "string") {
    errorMessage = error;
  } else {
    errorMessage = "Unknown error";
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-red-600 dark:text-red-400 mb-4">
            {errorStatus || "Oops!"}
          </h1>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            エラーが発生しました
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            {errorMessage}
          </p>
          <div className="space-y-3">
            <Link
              to="/"
              className="block w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            >
              ホームに戻る
            </Link>
            <button
              onClick={() => window.location.reload()}
              className="block w-full px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-md transition-colors"
            >
              再読み込み
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
