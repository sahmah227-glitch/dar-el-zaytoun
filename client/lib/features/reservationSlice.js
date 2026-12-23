import { createSlice } from "@reduxjs/toolkit";

export const emptyDraft = {
  name: "",
  phone: "",
  partySize: "2",
  day: "",
  month: "",
  year: "",
  time: "",
  notes: "",
};

const reservationSlice = createSlice({
  name: "reservation",
  initialState: { draft: emptyDraft },
  reducers: {
    updateDraft(state, action) {
      state.draft = { ...state.draft, ...action.payload };
    },
    resetDraft(state) {
      state.draft = emptyDraft;
    },
  },
});

export const { updateDraft, resetDraft } = reservationSlice.actions;
export const selectDraft = (state) => state.reservation.draft;

export default reservationSlice.reducer;
