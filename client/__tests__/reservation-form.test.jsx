import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { ReservationForm } from "@/components/ReservationForm";
import { makeStore } from "@/lib/store";
import { slotsByWeekday } from "@/lib/hours";

function renderForm() {
  return render(
    <Provider store={makeStore()}>
      <ReservationForm
        slotsByWeekday={slotsByWeekday()}
        minDate="2027-01-01"
        maxDate="2027-03-01"
        maxPartySize={12}
        phoneDisplay="0120 127 7463"
      />
    </Provider>,
  );
}

describe("booking form validation", () => {
  it("blocks an empty submit and explains what is missing", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "أكّد الحجز" }));

    expect(screen.getByText("اكتب الاسم بالكامل (٣ حروف على الأقل)")).toBeInTheDocument();
    expect(screen.getByText(/رقم موبايل مصري غير صحيح/)).toBeInTheDocument();
    expect(global.__routerPush).not.toHaveBeenCalled();
  });

  it("rejects a phone number that is not Egyptian", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText("الاسم بالكامل"), "سارة أحمد");
    await user.type(screen.getByLabelText("رقم الموبايل"), "12345");
    await user.click(screen.getByRole("button", { name: "أكّد الحجز" }));

    expect(screen.getByText(/رقم موبايل مصري غير صحيح/)).toBeInTheDocument();
  });

  it("shows the available times once a date is picked, then books it", async () => {
    const user = userEvent.setup();
    const store = makeStore();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, ref: "DZ-7K4QP" }),
    });

    render(
      <Provider store={store}>
        <ReservationForm
          slotsByWeekday={slotsByWeekday()}
          minDate="2027-01-01"
          maxDate="2027-03-01"
          maxPartySize={12}
          phoneDisplay="0120 127 7463"
        />
      </Provider>,
    );

    await user.type(screen.getByLabelText("الاسم بالكامل"), "سارة أحمد");
    await user.type(screen.getByLabelText("رقم الموبايل"), "01012345678");

    // 8 January 2027 is a Friday: the kitchen opens at 14:00
    await user.selectOptions(screen.getByLabelText("اليوم"), "8");
    await user.selectOptions(screen.getByLabelText("الشهر"), "1");
    await user.selectOptions(screen.getByLabelText("السنة"), "2027");

    const slot = await screen.findByRole("button", { name: "2:00 م" });
    await user.click(slot);
    expect(slot).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "أكّد الحجز" }));

    await waitFor(() => expect(global.__routerPush).toHaveBeenCalledWith("/reserve/confirmation/DZ-7K4QP"));

    const [url, options] = global.fetch.mock.calls[0];
    expect(String(url)).toContain("/api/reservations");
    expect(JSON.parse(options.body)).toMatchObject({
      name: "سارة أحمد",
      phone: "01012345678",
      date: "2027-01-08",
      time: "14:00",
    });
  });

  it("keeps the user on the form when the server refuses the booking", async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ ok: false, error: "اليوم ده كامل" }),
    });

    renderForm();

    await user.type(screen.getByLabelText("الاسم بالكامل"), "سارة أحمد");
    await user.type(screen.getByLabelText("رقم الموبايل"), "01012345678");
    await user.selectOptions(screen.getByLabelText("اليوم"), "8");
    await user.selectOptions(screen.getByLabelText("الشهر"), "1");
    await user.selectOptions(screen.getByLabelText("السنة"), "2027");
    await user.click(await screen.findByRole("button", { name: "2:00 م" }));
    await user.click(screen.getByRole("button", { name: "أكّد الحجز" }));

    expect(await screen.findByText("اليوم ده كامل")).toBeInTheDocument();
    expect(global.__routerPush).not.toHaveBeenCalled();
  });
});
