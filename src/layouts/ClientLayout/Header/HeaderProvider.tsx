import { BreakpointsContext } from "@/contexts/breakpoints";
import { useTheme } from "@mui/material/styles";
import { ProviderProps, useContext } from "react";
import HeaderContext, { HeaderContextType } from "./HeaderContext";

type HeaderProviderProps = Omit<ProviderProps<HeaderContextType>, "value">;

function HeaderProvider(props: HeaderProviderProps) {
  const theme = useTheme();
  const { xsAndDown, mdAndUp } = useContext(BreakpointsContext);
  const headerHeight: number = (xsAndDown ? theme.constants.xsHeaderHeight : theme.constants.headerHeight) || 0;
  const topHeaderHeight: number = mdAndUp ? theme.constants.topHeaderHeight : 0;
  const bottomHeaderHeight: number = mdAndUp ? theme.constants.headerHeight : 0;
  const headerClientHeight: number = headerHeight + topHeaderHeight + bottomHeaderHeight;
  document.body.style.setProperty("--top-header-height", `${topHeaderHeight}px`);
  document.body.style.setProperty("--bottom-header-height", `${bottomHeaderHeight}px`);
  document.body.style.setProperty("--header-height", `${headerHeight}px`);
  document.body.style.setProperty("--header-client-height", `${headerClientHeight}px`);

  return (
    <HeaderContext.Provider
      value={{ headerHeight, topHeaderHeight, bottomHeaderHeight, headerClientHeight }}
      {...props}
    />
  );
}

export default HeaderProvider;
