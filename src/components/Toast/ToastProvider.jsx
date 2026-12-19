import { useCallback, useEffect, useState } from "react";
import styles from "./ToastProvider.module.css";
import { useSoundEffects } from "../../utils/soundEffects";
import { ToastContext } from "./toastContext";

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const soundEffects = useSoundEffects();

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((text, type = "success", duration = 2800) => {
    const id = ++toastId;
    setToasts((prev) => [...prev.slice(-4), { id, text, type }]);

    if (type === "achievement") {
      soundEffects.achievement.unlock();
    } else if (type === "success") {
      soundEffects.ui.success();
    } else if (type === "error") {
      soundEffects.ui.error();
    }

    setTimeout(() => dismiss(id), duration);
    return id;
  }, [dismiss, soundEffects]);

  useEffect(() => {
    const onAchievement = (e) => {
      const { label, desc } = e.detail;
      showToast(`🏆 ${label} — ${desc}`, "achievement", 4000);
    };

    const onScore = (e) => {
      if (e.detail?.isNewBest) {
        showToast("New personal best!", "success");
        soundEffects.achievement.personalBest();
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
            {toast.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
