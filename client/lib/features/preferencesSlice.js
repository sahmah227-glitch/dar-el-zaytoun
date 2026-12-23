import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  locale: "ar",
  menuView: "grid",
};

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    setLocale(state, action) {
      state.locale = action.payload === "en" ? "en" : "ar";
    },
    setMenuView(state, action) {
      state.menuView = action.payload === "list" ? "list" : "grid";
    },
  },
});

export const { setLocale, setMenuView } = preferencesSlice.actions;
export const selectLocale = (state) => state.preferences.locale;
export const selectMenuView = (state) => state.preferences.menuView;

export default preferencesSlice.reducer;
