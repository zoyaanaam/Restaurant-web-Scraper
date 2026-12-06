import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth";

// Theme (matches Home.css "aurora studio")
const INK = "#16122b";
const INK_SOFT = "rgba(22, 18, 43, 0.72)";
const PAPER = "rgba(250, 246, 238, 0.85)";
const LEMON = "#ffe66d";
const VIOLET = "#6c4dff";
const VIOLET_DEEP = "#4b2fe0";
const CORAL = "#ff6f61";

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
    background: PAPER,
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    borderBottom: `1.5px solid ${INK}`,
    fontFamily:
      '"Space Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif',
  },
  brand: {
    display: "inline-flex",
    alignItems: "center",
    gap: 12,
    color: INK,
    fontSize: "clamp(15px, 4vw, 19px)",
    fontWeight: 700,
    letterSpacing: "-0.03em",
    textDecoration: "none",
  },
  brandIcon: {
    display: "grid",
    placeItems: "center",
    width: 36,
    height: 36,
    borderRadius: 12,
    background: `linear-gradient(135deg, ${VIOLET}, ${CORAL})`,
    border: `1.5px solid ${INK}`,
    color: "#fff",
    fontSize: 18,
    fontWeight: 700,
    transition: "transform 0.2s",
  },
  links: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    flexWrap: "wrap",
    gap: 6,
  },
  link: {
    padding: "8px 14px",
    borderRadius: 999,
    border: "1.5px solid transparent",
    fontSize: 14,
    fontWeight: 500,
    textDecoration: "none",
    whiteSpace: "nowrap",
    transition: "background 0.15s, color 0.15s, border-color 0.15s",
  },
  register: {
    padding: "9px 18px",
    borderRadius: 999,
    background: `linear-gradient(120deg, ${VIOLET}, ${VIOLET_DEEP})`,
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    textDecoration: "none",
    whiteSpace: "nowrap",
  },
  user: {
    color: INK_SOFT,
    fontSize: 13,
    fontWeight: 500,
    padding: "0 6px",
  },
  logout: {
    padding: "8px 16px",
    borderRadius: 999,
    border: `1.5px solid ${INK}`,
    background: "transparent",
    color: INK,
    fontFamily: "inherit",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.15s",
  },
};

function linkStyle(isActive, isHovered) {
  if (isActive) {
    return {
      ...styles.link,
      background: LEMON,
      borderColor: INK,
      color: INK,
    };
  }

  return {
    ...styles.link,
    background: isHovered ? "rgba(22, 18, 43, 0.06)" : "transparent",
    color: isHovered ? INK : INK_SOFT,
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