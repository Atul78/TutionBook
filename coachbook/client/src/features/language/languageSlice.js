import { createSlice } from "@reduxjs/toolkit";

const languageSlice = createSlice({
  name: "language",
  initialState: { lang: localStorage.getItem("lang") || "hi" },
  reducers: {
    setLanguage(state, { payload }) {
      state.lang = payload; // 'hi' ya 'en'
      localStorage.setItem("lang", payload);
    },
  },
});

export const { setLanguage } = languageSlice.actions;
export default languageSlice.reducer;
