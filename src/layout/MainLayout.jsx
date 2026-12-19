import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";
import ErrorBoundary from "../components/ErrorBoundary/ErrorBoundary";
import { ToastProvider } from "../components/Toast/ToastProvider";
import KeyboardShortcuts from "../components/KeyboardShortcuts/KeyboardShortcuts";
import styles from "./MainLayout.module.css";

function MainLayout() {
  const location = useLocation();

  return (
    <ToastProvider>
      <div className={styles.wrapper}>
        <Navbar />

        <main className={styles.main}>
          <ErrorBoundary>
            <AnimatePresence mode="wait">
              <motion.div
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

        <Footer />
        <KeyboardShortcuts />
      </div>
    </ToastProvider>
  );
}

export default MainLayout;
