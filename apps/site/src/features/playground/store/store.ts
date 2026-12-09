import { configureStore } from "@reduxjs/toolkit";
import execution from "./execution";
import { persistMiddleware } from "./persistMiddleware";
import preferences from "./preferences";
import tabs from "./tabs";

export const store = configureStore({
  reducer: { tabs, execution, preferences },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(persistMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
