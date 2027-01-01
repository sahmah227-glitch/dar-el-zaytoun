import cartReducer, {
  addItem,
  clearCart,
  decreaseItem,
  removeItem,
  selectCartCount,
  selectCartItems,
  selectCartTotal,
} from "@/lib/features/cartSlice";

const koshari = {
  id: "koshari",
  nameAr: "كشري",
  name: "Koshari",
  price: 65,
  image: "/images/dishes/koshari.webp",
};

const kofta = {
  id: "kofta-kebab",
  nameAr: "كفتة وكباب",
  name: "Kofta & Kebab",
  price: 220,
  image: "/images/dishes/kofta-kebab.webp",
};

const stateOf = (items) => ({ cart: { items } });

describe("cart slice", () => {
  it("adds a dish and increases its quantity when the same dish is added twice", () => {
    let state = cartReducer(undefined, addItem(koshari));
    state = cartReducer(state, addItem(koshari));

    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toMatchObject({ id: "koshari", price: 65, qty: 2 });
  });

  it("keeps two different dishes as separate lines", () => {
    let state = cartReducer(undefined, addItem(koshari));
    state = cartReducer(state, addItem(kofta));

    expect(state.items.map((item) => item.id)).toEqual(["koshari", "kofta-kebab"]);
  });

  it("calculates the total as price times quantity for every line", () => {
    const state = stateOf([
      { ...koshari, qty: 3 },
      { ...kofta, qty: 2 },
    ]);

    // 3 × 65 + 2 × 220 = 635
    expect(selectCartTotal(state)).toBe(635);
    expect(selectCartCount(state)).toBe(5);
    expect(selectCartItems(state)).toHaveLength(2);
  });

  it("drops the line when the quantity is decreased to zero", () => {
    let state = cartReducer(undefined, addItem(koshari));
    state = cartReducer(state, decreaseItem("koshari"));

    expect(state.items).toEqual([]);
    expect(selectCartTotal(stateOf(state.items))).toBe(0);
  });

  it("removes a line directly and empties the cart on clear", () => {
    let state = cartReducer(undefined, addItem(koshari));
    state = cartReducer(state, addItem(kofta));
    state = cartReducer(state, removeItem("koshari"));
    expect(state.items.map((item) => item.id)).toEqual(["kofta-kebab"]);

    state = cartReducer(state, clearCart());
    expect(state.items).toEqual([]);
  });
});
