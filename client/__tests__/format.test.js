import { formatArabicDate, formatPhone, formatPrice, formatTime } from "@/lib/format";
import { slotsForDay } from "@/lib/hours";

describe("formatting helpers", () => {
  it("writes prices in Egyptian pounds", () => {
    expect(formatPrice(65)).toBe("65 ج.م");
  });

  it("turns 24-hour times into 12-hour Arabic times", () => {
    expect(formatTime("13:30")).toBe("1:30 م");
    expect(formatTime("09:05")).toBe("9:05 ص");
    expect(formatTime("00:15")).toBe("12:15 ص");
  });

  it("writes a date with its Arabic weekday", () => {
    expect(formatArabicDate("2026-12-26")).toBe("السبت 26 ديسمبر 2026");
  });

  it("groups an 11-digit mobile number for reading", () => {
    expect(formatPhone("01001234567")).toBe("0100 123 4567");
    expect(formatPhone("12345")).toBe("12345");
  });
});

describe("booking slots", () => {
  it("builds 30-minute slots up to the last slot before closing", () => {
    const friday = slotsForDay(5); // 14:00 – 02:00
    expect(friday[0]).toBe("14:00");
    expect(friday).toContain("14:30");
    expect(friday).not.toContain("02:00"); // never a slot at closing time
    expect(friday[friday.length - 1]).toBe("01:30"); // last slot is 30 minutes before close
  });

  it("returns no slots on a day the kitchen is closed", () => {
    expect(slotsForDay(9)).toEqual([]);
  });
});
