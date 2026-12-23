import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "@phosphor-icons/react";
import styles from "./KeyboardShortcuts.module.css";

const SHORTCUTS = [
  { keys: ["H"], action: "Go to Home" },
  { keys: ["T"], action: "Go to Tests" },
  { keys: ["L"], action: "Go to Leaderboard" },
  { keys: ["S"], action: "Open Settings" },
  { keys: ["?"], action: "Show shortcuts" },
  { keys: ["Esc"], action: "Close panel" },
];

function KeyboardShortcuts() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) {
        if (e.key === "Escape") setOpen(false);
        return;
      }

      if (e.key === "?" || (e.shiftKey && e.key === "/")) {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }

      if (e.key === "Escape") {
        setOpen(false);
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      switch (e.key.toLowerCase()) {
        case "h":
          e.preventDefault();
          navigate("/");
          break;
        case "t":
          e.preventDefault();
          navigate("/tests");
          break;
        case "l":
          e.preventDefault();
          navigate("/leaderboard");
          break;
        case "s":
          e.preventDefault();
          navigate("/settings");
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [navigate]);

  if (!open) return null;

  return (
    <div className={styles.overlay} onClick={() => setOpen(false)} role="presentation">
      <div
        className={styles.panel}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Keyboard shortcuts"
      >
        <div className={styles.header}>
          <h2>Keyboard Shortcuts</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close">
            <X weight="light" aria-hidden="true" />
          </button>
        </div>
        <ul className={styles.list}>
          {SHORTCUTS.map((item) => (
            <li key={item.action}>
              <span>{item.action}</span>
              <span className={styles.keys}>
                {item.keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <p className={styles.hint}>Press ? anywhere to toggle this panel</p>
      </div>
    </div>
  );
}

export default KeyboardShortcuts;
