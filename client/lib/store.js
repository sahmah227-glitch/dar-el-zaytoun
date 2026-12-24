import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./features/cartSlice";
import reservationReducer from "./features/reservationSlice";

export function makeStore() {
  return configureStore({
    reducer: {
      cart: cartReducer,
      reservation: reservationReducer,
    },
  });
}
