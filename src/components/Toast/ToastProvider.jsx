import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Trophy } from "@phosphor-icons/react";
import styles from "./ToastProvider.module.css";
import { useSoundEffects } from "../../utils/soundEffects";
import { ToastContext } from "./toastContext";

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const soundEffects = useSoundEffects();
  const location = useLocation();
  const isGameRoute = location.pathname.startsWith("/tests/");

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((text, type = "success", duration = 2800) => {
    const id = ++toastId;
    setToasts((prev) => [...prev.slice(-4), { id, text, type }]);

    if (type === "achievement") {
      soundEffects.achievement.unlock();
    } else if (type === "success" && !isGameRoute) {
      soundEffects.ui.success();
    } else if (type === "error" && !isGameRoute) {
      soundEffects.ui.error();
    } else if (type === "personalBest") {
      soundEffects.achievement.personalBest();
    }

    setTimeout(() => dismiss(id), duration);
    return id;
  }, [dismiss, isGameRoute, soundEffects]);

  useEffect(() => {
    const onAchievement = (e) => {
      const { label, desc } = e.detail;
      showToast(`${label} — ${desc}`, "achievement", 4000);
    };

    const onScore = (e) => {
      if (e.detail?.isNewBest) {
        showToast("New personal best!", "personalBest");
      }
    };

    window.addEventListener("brainforge:achievement", onAchievement);
    window.addEventListener("brainforge:score", onScore);
    return () => {
      window.removeEventListener("brainforge:achievement", onAchievement);
      window.removeEventListener("brainforge:score", onScore);
    };
  }, [showToast, soundEffects]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className={styles.container} aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`${styles.toast} ${styles[toast.type]}`}
            role="status"
          >
            {toast.type === "achievement" && (
              <Trophy
                className={styles.toastIcon}
                weight="light"
                aria-hidden="true"
              />
            )}
            <span>{toast.text}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
