import { Action, ThunkAction, combineReducers, configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import appApi from "./apis/appApi";
import authSlice from "./slices/authSlice";
import counterSlice from "./slices/counterSlice";
import { notificationSlice } from "./slices/notificationSlice";
import rtkQueryErrorLoggerMiddleware from "./utils/rtkQueryErrorLoggerMiddleware";

// development environment only
// const reduxLogger = require("redux-logger");
// const logger = reduxLogger.createLogger();

const rootReducer = combineReducers({
  [authSlice.name]: authSlice.reducer,
  [counterSlice.name]: counterSlice.reducer,
  [notificationSlice.name]: notificationSlice.reducer,
  [appApi.reducerPath]: appApi.reducer,
});

/**
 * Creates a new store. The app uses the single `store` below; tests call this to get an isolated store per test.
 */
export const setupStore = (preloadedState?: Partial<RootState>) => configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(
    appApi.middleware,
    rtkQueryErrorLoggerMiddleware,
    // logger,
  ),
  preloadedState,
});

const store = setupStore();

setupListeners(store.dispatch);

export default store;

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore["dispatch"];
export type AppThunk<ReturnType = void> = ThunkAction<
  ReturnType,
  RootState,
  unknown,
  Action<string>
>;
