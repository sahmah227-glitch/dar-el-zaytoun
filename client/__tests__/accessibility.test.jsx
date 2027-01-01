import { render } from "@testing-library/react";
import { axe } from "jest-axe";
import { Provider } from "react-redux";
import { MenuBrowser } from "@/components/MenuBrowser";
import { OrderTrackForm } from "@/components/OrderTrackForm";
import { CartLink } from "@/components/CartLink";
import { makeStore } from "@/lib/store";
import { categories, dishes } from "./fixtures";

const options = { rules: { region: { enabled: false } } };

describe("accessibility checks", () => {
  it("the menu has no detectable accessibility problems", async () => {
    const { container } = render(
      <Provider store={makeStore()}>
        <MenuBrowser dishes={dishes} categories={categories} />
      </Provider>,
    );

    expect(await axe(container, options)).toHaveNoViolations();
  });

  it("the order tracking form has no detectable accessibility problems", async () => {
    const { container } = render(<OrderTrackForm />);

    expect(await axe(container, options)).toHaveNoViolations();
  });

  it("the cart link always has an accessible name", async () => {
    const { container } = render(
      <Provider store={makeStore()}>
        <CartLink />
      </Provider>,
    );

    expect(await axe(container, options)).toHaveNoViolations();
  });
});
