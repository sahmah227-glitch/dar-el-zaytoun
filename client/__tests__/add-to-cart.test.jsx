import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { AddToCartButton } from "@/components/AddToCartButton";
import { CartLink } from "@/components/CartLink";
import { makeStore } from "@/lib/store";
import { selectCartCount, selectCartTotal } from "@/lib/features/cartSlice";
import { dishes } from "./fixtures";

describe("adding a dish to the cart", () => {
  it("puts the dish in the store and shows the count on the cart link", async () => {
    const user = userEvent.setup();
    const store = makeStore();
    const dish = dishes[1]; // كفتة وكباب, 220

    render(
      <Provider store={store}>
        <AddToCartButton dish={dish} />
        <CartLink />
      </Provider>,
    );

    expect(screen.getByRole("link", { name: "سلة الطلب" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "أضف كفتة وكباب لاختياراتك" }));

    expect(selectCartCount(store.getState())).toBe(1);
    expect(selectCartTotal(store.getState())).toBe(220);
    expect(screen.getByRole("link", { name: "سلة الطلب: 1 صنف" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "أضف كفتة وكباب لاختياراتك" })).toHaveTextContent("اتضاف");
  });
});
