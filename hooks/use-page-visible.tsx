import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
};

const subscribeNever = () => () => {};

const usePageVisible = (enabled = true) =>
  useSyncExternalStore(
    enabled ? subscribe : subscribeNever,
    () => enabled && document.visibilityState === "visible",
    () => false,
  );

export default usePageVisible;
