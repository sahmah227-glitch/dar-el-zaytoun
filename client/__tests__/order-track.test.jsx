import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { OrderTrackForm } from "@/components/OrderTrackForm";

describe("order tracking form", () => {
  it("explains the code format when the code is wrong", async () => {
    const user = userEvent.setup();
    render(<OrderTrackForm />);

    await user.type(screen.getByLabelText("كود الطلب"), "ABC");
    await user.click(screen.getByRole("button", { name: "شوف حالة الطلب" }));

    expect(screen.getByText(/كود الطلب شكله DZ-XXXXX/)).toBeInTheDocument();
    expect(global.__routerPush).not.toHaveBeenCalled();
  });

  it("opens the order page for a valid code, whatever the letter case", async () => {
    const user = userEvent.setup();
    render(<OrderTrackForm />);

    await user.type(screen.getByLabelText("كود الطلب"), "dz-7k4qp");
    await user.click(screen.getByRole("button", { name: "شوف حالة الطلب" }));

    expect(global.__routerPush).toHaveBeenCalledWith("/checkout/DZ-7K4QP");
  });
});
