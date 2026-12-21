import { Action, ThunkAction, combineReducers, configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import appApi from "./apis/appApi";
import authSlice from "./slices/authSlice";
import brandSlice from "./slices/brandSlice";
import cartSlice from "./slices/cartSlice";
import categorySlice from "./slices/categorySlice";
import counterSlice from "./slices/counterSlice";
import { notificationSlice } from "./slices/notificationSlice";
import roleSlice from "./slices/roleSlice";
import { getPreloadedCartState } from "./utils/cartUtils";
import listenerMiddleware from "./utils/listenerMiddleware";
import rtkQueryErrorLoggerMiddleware from "./utils/rtkQueryErrorLoggerMiddleware";

// development environment only
// const reduxLogger = require("redux-logger");
// const logger = reduxLogger.createLogger();

const rootReducer = combineReducers({
  [authSlice.name]: authSlice.reducer,
  [brandSlice.name]: brandSlice.reducer,
  [cartSlice.name]: cartSlice.reducer,
  [categorySlice.name]: categorySlice.reducer,
  [counterSlice.name]: counterSlice.reducer,
  [notificationSlice.name]: notificationSlice.reducer,
  [roleSlice.name]: roleSlice.reducer,
  [appApi.reducerPath]: appApi.reducer,
});

/**
 * Creates a new store. The app uses the single `store` below; tests call this to get an isolated store per test.
 */
export const setupStore = (preloadedState?: Partial<RootState>) => configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => getDefaultMiddleware()
    .concat(
      appApi.middleware,
      rtkQueryErrorLoggerMiddleware,
      // logger,
    )
    .prepend(
      listenerMiddleware.middleware,
    ),
  preloadedState,
});

const store = setupStore({
  cart: getPreloadedCartState(),
});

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
