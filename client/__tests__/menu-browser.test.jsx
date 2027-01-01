import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import userEvent from "@testing-library/user-event";
import { MenuBrowser } from "@/components/MenuBrowser";
import { makeStore } from "@/lib/store";
import { categories, dishes } from "./fixtures";

function renderMenu() {
  return render(
    <Provider store={makeStore()}>
      <MenuBrowser dishes={dishes} categories={categories} />
    </Provider>,
  );
}

describe("menu browser", () => {
  it("renders every dish with its Arabic name and price", () => {
    renderMenu();

    expect(screen.getByRole("heading", { name: "كشري" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "كفتة وكباب" })).toBeInTheDocument();
    expect(screen.getByText("220")).toBeInTheDocument();
  });

  it("filters the list by the search box", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.type(screen.getByRole("searchbox", { name: "ابحث في المنيو" }), "كشري");

    expect(screen.getByRole("heading", { name: "كشري" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "كفتة وكباب" })).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("1 طبق");
  });

  it("shows an empty state and can clear it", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.type(screen.getByRole("searchbox", { name: "ابحث في المنيو" }), "بيتزا");
    expect(screen.getByText("مفيش نتايج للبحث ده")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "امسح البحث" }));
    expect(screen.getByRole("heading", { name: "كشري" })).toBeInTheDocument();
  });

  it("filters by category button and marks the active filter", async () => {
    const user = userEvent.setup();
    renderMenu();

    const grills = screen.getByRole("button", { name: /مشويات/ });
    await user.click(grills);

    expect(grills).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { name: "كفتة وكباب" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "كشري" })).not.toBeInTheDocument();
  });
});
