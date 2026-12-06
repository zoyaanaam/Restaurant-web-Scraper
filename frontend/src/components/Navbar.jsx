import { useState, useEffect } from "react";
import { NavLink, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/auth";

// Theme (matches Home.css "aurora studio")
const INK = "#16122b";
const INK_SOFT = "rgba(22, 18, 43, 0.72)";
const PAPER = "rgba(250, 246, 238, 0.92)";
const PAPER_SOLID = "#faf6ee";
const LEMON = "#ffe66d";
const VIOLET = "#6c4dff";
const VIOLET_DEEP = "#4b2fe0";
const CORAL = "#ff6f61";

const MOBILE_QUERY = "(max-width: 760px)";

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
    minWidth: 0,
    color: INK,
    fontSize: "clamp(15px, 4vw, 19px)",
    fontWeight: 700,
    letterSpacing: "-0.03em",
    textDecoration: "none",
  },

  brandText: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  brandIcon: {
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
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

  // Mobile styles
  navMobile: {
    minHeight: 64,
    padding: "10px 16px",
  },

  menuButton: {
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    width: 42,
    height: 42,
    padding: 0,
    borderRadius: 12,
    border: `1.5px solid ${INK}`,
    background: "#fff",
    color: INK,
    cursor: "pointer",
  },

  menu: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    gap: 6,
    padding: 16,
    background: PAPER_SOLID,
    borderBottom: `1.5px solid ${INK}`,
    boxShadow: "0 18px 28px -14px rgba(22, 18, 43, 0.35)",
  },

  linkMobile: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 16px",
    fontSize: 16,
  },

  registerMobile: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 16px",
    fontSize: 16,
    textAlign: "center",
    marginTop: 6,
  },

  userMobile: {
    padding: "8px 6px 4px",
    fontSize: 14,
  },

  logoutMobile: {
    width: "100%",
    padding: "13px 16px",
    fontSize: 16,
    marginTop: 4,
  },
};

// =================================
// LINK STYLING
// =================================

function linkStyle(isActive, isHovered, mobile) {
  const base = mobile
    ? { ...styles.link, ...styles.linkMobile }
    : styles.link;

  if (isActive) {
    return {
      ...base,
      background: LEMON,
      borderColor: INK,
      color: INK,
    };
  }

  return {
    ...base,
    background: isHovered ? "rgba(22, 18, 43, 0.06)" : "transparent",
    color: isHovered ? INK : INK_SOFT,
  };
}

// =================================
// MOBILE DETECTION HOOK
// =================================

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(MOBILE_QUERY).matches
      : false
  );

  useEffect(() => {
    if (!window.matchMedia) return;

    const media = window.matchMedia(MOBILE_QUERY);

    const update = (event) => {
      setIsMobile(event.matches);
    };

    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
    };
  }, []);

  return isMobile;
}

// =================================
// HAMBURGER MENU ICON
// =================================

function MenuIcon({ open }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {open ? (
        <>
          <path d="M6 6l12 12" />
          <path d="M18 6L6 18" />
        </>
      ) : (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )}
    </svg>
  );
}

// =================================
// NAVBAR COMPONENT
// =================================

export default function Navbar() {
  const [hovered, setHovered] = useState("");
  const [brandHover, setBrandHover] = useState(false);
  const [open, setOpen] = useState(false);

  const { user, isAuthenticated, logout } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();

  // Close mobile menu when switching to desktop
  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 761px)");

    const handleDesktopChange = (event) => {
      if (event.matches) {
        setOpen(false);
      }
    };

    desktopQuery.addEventListener("change", handleDesktopChange);

    return () => {
      desktopQuery.removeEventListener("change", handleDesktopChange);
    };
  }, []);

  // After navigating to Home from another page, scroll to the About section
  useEffect(() => {
    if (location.pathname !== "/" || location.state?.scrollTo !== "about") {
      return;
    }

    const timer = setTimeout(() => {
      document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });

      // clear the state so a refresh doesn't scroll again
      navigate("/", { replace: true, state: null });
    }, 100);

    return () => clearTimeout(timer);
  }, [location, navigate]);

  // Close menu
  const closeMenu = () => {
    setOpen(false);
  };

  // About link: works from any page
  function handleAbout(event) {
    event.preventDefault();
    closeMenu();

    if (location.pathname === "/") {
      document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/", { state: { scrollTo: "about" } });
    }
  }

  // Hover effects
  const hoverProps = (name) => ({
    onMouseEnter: () => setHovered(name),
    onMouseLeave: () => setHovered(""),
    onFocus: () => setHovered(name),
    onBlur: () => setHovered(""),
  });

  // Logout
  function handleLogout() {
    logout();
    closeMenu();
    navigate("/login");
  }

  // Responsive styles
  const navStyle = isMobile
    ? { ...styles.nav, ...styles.navMobile }
    : styles.nav;

  const linksStyle = isMobile ? styles.menu : styles.links;

  const showLinks = !isMobile || open;

  // =================================
  // RENDER
  // =================================

  return (
    <nav className="navbar" style={navStyle}>
      {/* BRAND */}
      <NavLink
        to="/"
        className="brand"
        style={styles.brand}
        onClick={closeMenu}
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

        <span style={styles.brandText}>
          RestaurantWebScraper
        </span>
      </NavLink>

      {/* MOBILE MENU BUTTON */}
      {isMobile && (
        <button
          type="button"
          style={styles.menuButton}
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          <MenuIcon open={open} />
        </button>
      )}

      {/* NAVIGATION LINKS */}
      {showLinks && (
        <div className="nav-links" style={linksStyle}>
          {/* HOME */}
          <NavLink
            to="/"
            end
            onClick={closeMenu}
            style={({ isActive }) =>
              linkStyle(isActive, hovered === "home", isMobile)
            }
            {...hoverProps("home")}
          >
            Home
          </NavLink>

          {/* HISTORY */}
          {isAuthenticated && (
            <NavLink
              to="/history"
              onClick={closeMenu}
              style={({ isActive }) =>
                linkStyle(isActive, hovered === "history", isMobile)
              }
              {...hoverProps("history")}
            >
              History
            </NavLink>
          )}

          {/* ABOUT */}
          <a
            href="/#about"
            onClick={handleAbout}
            style={linkStyle(false, hovered === "about", isMobile)}
            {...hoverProps("about")}
          >
            About
          </a>

          {/* AUTHENTICATION LINKS */}
          {!isAuthenticated ? (
            <>
              {/* LOGIN */}
              <Link
                to="/login"
                onClick={closeMenu}
                style={linkStyle(false, hovered === "login", isMobile)}
                {...hoverProps("login")}
              >
                Login
              </Link>

              {/* REGISTER */}
              <Link
                to="/register"
                onClick={closeMenu}
                style={
                  isMobile
                    ? {
                        ...styles.register,
                        ...styles.registerMobile,
                      }
                    : styles.register
                }
              >
                Register
              </Link>
            </>
          ) : (
            <>
              {/* USER */}
              <span
                style={
                  isMobile
                    ? {
                        ...styles.user,
                        ...styles.userMobile,
                      }
                    : styles.user
                }
              >
                Hi, {user?.name || "User"}
              </span>

              {/* LOGOUT */}
              <button
                type="button"
                style={
                  isMobile
                    ? {
                        ...styles.logout,
                        ...styles.logoutMobile,
                      }
                    : styles.logout
                }
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}