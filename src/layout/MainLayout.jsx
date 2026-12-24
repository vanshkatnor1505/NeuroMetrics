import { useCallback } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import ErrorBoundary from "../components/ErrorBoundary/ErrorBoundary";
import { ToastProvider } from "../components/Toast/ToastProvider";
import KeyboardShortcuts from "../components/KeyboardShortcuts/KeyboardShortcuts";
import styles from "./MainLayout.module.css";
import { useSoundEffects } from "../utils/soundEffects";

function MainLayout() {
  const location = useLocation();
  const isGameRoute = location.pathname.startsWith("/tests/");
  const soundEffects = useSoundEffects();
  const handleUiButtonClick = useCallback((event) => {
    if (isGameRoute || !(event.target instanceof Element)) return;
    if (event.target.closest("button, [role='button']")) {
      soundEffects.ui.click();
    }
  }, [isGameRoute, soundEffects]);

  return (
    <ToastProvider>
      <div
        className={`${styles.wrapper} ${isGameRoute ? styles.gameWrapper : ""}`}
        onClickCapture={handleUiButtonClick}
      >
        {!isGameRoute && <Navbar />}

        <main className={`${styles.main} ${isGameRoute ? styles.gameMain : ""}`}>
          <ErrorBoundary>
            <AnimatePresence mode="wait">
              <motion.div
                className={isGameRoute ? styles.gameStage : undefined}
                key={location.pathname}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </ErrorBoundary>
        </main>

        {!isGameRoute && <Footer />}
        {!isGameRoute && <KeyboardShortcuts />}
      </div>
    </ToastProvider>
  );
}

export default MainLayout;
