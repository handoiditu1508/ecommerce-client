import { ConfirmationDialogProvider } from "@/features/confirmationDialog";
import { AppStore } from "@/redux/store";
import { mainTheme } from "@/themes";
import { ThemeProvider } from "@mui/material/styles";
import { ReactNode } from "react";
import { Provider } from "react-redux";

type TestProvidersProps = {
  store: AppStore;
  children: ReactNode;
};

/**
 * The app-level providers from `src/AppProvider.tsx` that pages need, without auth bootstrapping.
 * Must be rendered inside a router (AppThemeProvider reads the location).
 */
function TestProviders({ store, children }: TestProvidersProps) {
  return (
    <Provider store={store}>
      <ConfirmationDialogProvider>
        <ThemeProvider theme={mainTheme} noSsr>
          {children}
        </ThemeProvider>
      </ConfirmationDialogProvider>
    </Provider>
  );
}

export default TestProviders;
