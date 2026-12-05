
import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Theme
const GREEN = "#082a22";
const CHALK = "#eef3e2";
const CHALK_SOFT = "rgba(238, 243, 226, 0.75)";
const BUTTER = "#ffd84d";

const styles = {
  nav: {
    position: "sticky",
    top: 0,
    zIndex: 20,
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 72,
    margin: 0,
    padding: "12px max(24px, calc((100% - 1120px) / 2))",
    background: GREEN,
    borderBottom: "1px solid rgba(238, 243, 226, 0.14)",
    fontFamily:
      '"Bricolage Grotesque", system-ui, -apple-system, "Segoe UI", sans-serif',
  },
  brand: {
    display: "inline-flex",
    alignItems: "center",
    gap: 12,
    color: CHALK,
    fontSize: "clamp(15px, 4vw, 19px)",
    fontWeight: 800,
    letterSpacing: "-0.02em",
    textDecoration: "none",
  },
  brandIcon: {
    display: "grid",
    placeItems: "center",
    width: 36,
    height: 36,
    borderRadius: 10,
    background: BUTTER,
    color: GREEN,
    fontSize: 18,
    fontWeight: 700,
  },
  links: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 6,
  },
  link: {
    padding: "9px 14px",
    borderRadius: 999,
    fontSize: 14,
    fontWeight: 600,
    textDecoration: "none",
    whiteSpace: "nowrap",
    transition: "background 0.15s, color 0.15s",
  },
  register: {
    padding: "9px 16px",
    borderRadius: 999,
    background: BUTTER,
    color: GREEN,
    fontSize: 14,
    fontWeight: 700,
    textDecoration: "none",
    whiteSpace: "nowrap",
  },
  user: {
    color: CHALK_SOFT,
    fontSize: 13,
    padding: "0 6px",
  },
  logout: {
    padding: "9px 14px",
    borderRadius: 999,
    border: "1px solid rgba(238,243,226,0.35)",
    background: "transparent",
    color: CHALK,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
};

function linkStyle(isActive, isHovered) {
  if (isActive) {
    return { ...styles.link, background: CHALK, color: GREEN };
  }

  return {
    ...styles.link,
    background: isHovered ? "rgba(238, 243, 226, 0.12)" : "transparent",
    color: isHovered ? CHALK : CHALK_SOFT,
  };
}

export default function Navbar() {
  const [hovered, setHovered] = useState("");
  const [brandHover, setBrandHover] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const hoverProps = (name) => ({
    onMouseEnter: () => setHovered(name),
    onMouseLeave: () => setHovered(""),
    onFocus: () => setHovered(name),
    onBlur: () => setHovered(""),
  });

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="navbar" style={styles.nav}>
      <NavLink
        to="/"
        className="brand"
        style={styles.brand}
        onMouseEnter={() => setBrandHover(true)}
        onMouseLeave={() => setBrandHover(false)}
      >
        <span
          className="brand-icon"
          style={{
            ...styles.brandIcon,
            transform: brandHover ? "rotate(6deg)" : "rotate(-6deg)",
          }}
        >
          ⌘
        </span>

        <span>RestaurantWebScraper</span>
      </NavLink>

      <div className="nav-links" style={styles.links}>
        <NavLink
          to="/"
          end
          style={({ isActive }) =>
            linkStyle(isActive, hovered === "home")
          }
          {...hoverProps("home")}
        >
          Home
        </NavLink>

        {isAuthenticated && (
          <NavLink
            to="/history"
            style={({ isActive }) =>
              linkStyle(isActive, hovered === "history")
            }
            {...hoverProps("history")}
          >
            History
          </NavLink>
        )}

        <a
          href="#about"
          style={linkStyle(false, hovered === "about")}
          {...hoverProps("about")}
        >
          About
        </a>

        {!isAuthenticated ? (
          <>
            <Link
              to="/login"
              style={linkStyle(false, hovered === "login")}
              {...hoverProps("login")}
            >
              Login
            </Link>

            <Link to="/register" style={styles.register}>
              Register
            </Link>
          </>
        ) : (
          <>
            <span style={styles.user}>
              Hi, {user?.name || "User"}
            </span>

            <button
              type="button"
              style={styles.logout}
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
