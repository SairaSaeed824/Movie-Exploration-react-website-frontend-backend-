import { Link } from "react-router-dom";
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext"; // Make sure ThemeContext exists
import "../styles/nav.css";

const Navbar = ({ user, onLogout }) => {
  const { theme, toggleTheme } = useContext(ThemeContext);

  return (
    <nav className={`navbar ${theme}`}>
      <div className="nav-container">
        <h2 className="logo">Movie Explorer</h2>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/search">Search</Link>
          <Link to="/favourites">Favorites</Link>
          <Link to="/watchlist">Watchlist</Link>

          {!user ? (
            <>
              <Link to="/login" className="btn">Login</Link>
              <Link to="/signup" className="btn">Sign Up</Link>
            </>
          ) : (
            <button onClick={onLogout} className="btn">Logout</button>
          )}

          {/* Theme Toggle */}
          <button onClick={toggleTheme} className="theme-toggle">
            {theme === "light" ? "🌙 Dark" : "☀️ Light"}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
