import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Theme = "light" | "dark";

export interface PreferencesState {
  theme: Theme;
}

const initialState: PreferencesState = { theme: "dark" };

const preferencesSlice = createSlice({
  name: "preferences",
  initialState,
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === "dark" ? "light" : "dark";
    },
    setTheme(state, action: PayloadAction<Theme>) {
      state.theme = action.payload;
    },
  },
});

export const { toggleTheme, setTheme } = preferencesSlice.actions;

export default preferencesSlice.reducer;
