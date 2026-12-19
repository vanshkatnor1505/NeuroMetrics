import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import styles from "./Navbar.module.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={styles.navbar}>
      <div className={styles.container}>
        <NavLink to="/" className={styles.logo} onClick={closeMenu}>
          Neuro<span className={styles.logoAccent}>Metrics</span>
        </NavLink>

        <nav className={`${styles.links} ${menuOpen ? styles.open : ""}`}>
          <NavLink to="/" className={styles.link} onClick={closeMenu}>
            Home
          </NavLink>
          <NavLink to="/tests" className={styles.link} onClick={closeMenu}>
            Tests
          </NavLink>
          <NavLink to="/leaderboard" className={styles.link} onClick={closeMenu}>
            Leaderboard
          </NavLink>
          <NavLink to="/settings" className={styles.link} onClick={closeMenu}>
            Settings
          </NavLink>
        </nav>

        <div className={styles.actions}>
          <Link to="/tests" className={styles.button} onClick={closeMenu}>
            Start Now
          </Link>

          <button
            type="button"
            className={`${styles.hamburger} ${menuOpen ? styles.active : ""}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className={styles.backdrop} onClick={closeMenu} aria-hidden="true" />
      )}
    </header>
  );
}

export default Navbar;
