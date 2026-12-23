import { createSlice } from "@reduxjs/toolkit";

const initialState = { items: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem(state, action) {
      const { id, nameAr, name, price, image } = action.payload;
      const existing = state.items.find((item) => item.id === id);
      if (existing) {
        existing.qty += 1;
        return;
      }
      state.items.push({ id, nameAr, name, price, image, qty: 1 });
    },
    removeItem(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    decreaseItem(state, action) {
      const item = state.items.find((entry) => entry.id === action.payload);
      if (!item) return;
      item.qty -= 1;
      if (item.qty <= 0) state.items = state.items.filter((entry) => entry.id !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
    hydrateCart(state, action) {
      state.items = Array.isArray(action.payload) ? action.payload : [];
    },
  },
});

export const { addItem, removeItem, decreaseItem, clearCart, hydrateCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) => state.cart.items.reduce((total, item) => total + item.qty, 0);
export const selectCartTotal = (state) => state.cart.items.reduce((total, item) => total + item.price * item.qty, 0);

export default cartSlice.reducer;
