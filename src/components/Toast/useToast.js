import { useContext } from "react";
import { ToastContext } from "./toastContext";

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: (text) => {
        console.warn("ToastProvider missing:", text);
      },
    };
  }
  return ctx;
}
