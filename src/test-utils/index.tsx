import { type ReactElement } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import { MemoryRouter } from "react-router";

// カスタム render 関数: Context Provider でラップ
interface CustomRenderOptions extends Omit<RenderOptions, "wrapper"> {
  // 将来的に初期ルート設定を追加可能
}

function customRender(ui: ReactElement, options?: CustomRenderOptions) {
  const { ...renderOptions } = options || {};

  function Wrapper({ children }: { children: React.ReactNode }) {
    return <MemoryRouter>{children}</MemoryRouter>;
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

// React Testing Library のすべてをエクスポート
export * from "@testing-library/react";
export { customRender as render };

// user-event のエクスポート
export { default as userEvent } from "@testing-library/user-event";
