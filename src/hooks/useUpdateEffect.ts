import { DependencyList, EffectCallback, useEffect, useRef } from "react";

/**
 * Accepts a function that contains imperative, possibly effectful code.
 * Ignore first render.
 *
 * @param effect Imperative function that can return a cleanup function
 * @param deps If present, effect will only activate if the values in the list change.
 *
 * @version 16.8.0
 * @see https://reactjs.org/docs/hooks-reference.html#useeffect
 */
export default function useUpdateEffect(effect: EffectCallback, deps?: DependencyList): void {
  const isFirstRender = useRef<boolean>(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;

      return;
    }

    return effect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  // reset on unmount so StrictMode's simulated remount still skips the first run
  useEffect(() => () => {
    isFirstRender.current = true;
  }, []);
}
