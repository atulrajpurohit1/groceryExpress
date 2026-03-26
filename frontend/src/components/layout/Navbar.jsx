import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, User, LogOut, Search, Menu, X, Package, Sun, Moon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [lastViewedCartCount, setLastViewedCartCount] = useState(() => parseInt(localStorage.getItem('lastViewedCartCount') || '0', 10));
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    if (location.pathname === "/cart") {
      setLastViewedCartCount(itemCount);
      localStorage.setItem("lastViewedCartCount", itemCount.toString());
    }
  }, [location.pathname, itemCount]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = e.target.search.value;
    if (query) navigate(`/?search=${query}`);
  };

  return (
    <nav className="bg-white dark:bg-gray-900 shadow-sm sticky top-0 z-50 transition-colors duration-300">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
              <Package className="text-white w-6 h-6" />
            </div>
            <span className="text-xl md:text-2xl font-black text-primary tracking-tight">
              GroceryExpress
            </span>
          </Link>

          {/* Search Bar - Desktop */}
          {isHomePage && (
            <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg mx-8 relative">
              <input
                name="search"
                type="text"
                placeholder="Search for groceries..."
                className="w-full bg-gray-100 dark:bg-gray-800 dark:text-gray-100 border-none rounded-xl py-2.5 pl-10 pr-4 focus:ring-2 focus:ring-primary/20 transition-all"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            </form>
          )}

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-6">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-300">
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link to="/cart" className="relative group">
              <div className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <ShoppingCart className="w-6 h-6 text-gray-700 dark:text-gray-300 group-hover:text-primary transition-colors" />
                {itemCount > 0 && location.pathname !== '/cart' && itemCount > lastViewedCartCount && (
                  <span className="absolute -top-1 -right-1 bg-secondary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white dark:border-[var(--color-whatsapp-panel)]">
                    {itemCount}
                  </span>
                )}
              </div>
            </Link>

            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end">
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Hello,</span>
                  <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{user.name}</span>
                </div>
                <div className="h-8 w-px bg-gray-200 dark:bg-gray-700"></div>
                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <Link to="/admin" className="text-sm font-semibold text-primary hover:underline">
                      Admin
                    </Link>
                  )}
                  <Link to="/orders" className="text-sm font-semibold text-gray-700 hover:text-primary">
                    Orders
                  </Link>
                  <button onClick={logout} className="p-2 text-gray-500 hover:text-secondary rounded-full hover:bg-red-50 transition-all">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-2 bg-primary text-white px-5 py-2 rounded-xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all">
                <User className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-4">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-1 text-gray-700 dark:text-gray-300">
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link to="/cart" className="relative">
              <ShoppingCart className="w-6 h-6 text-gray-700 dark:text-gray-300" />
              {itemCount > 0 && location.pathname !== '/cart' && itemCount > lastViewedCartCount && (
                <span className="absolute -top-2 -right-2 bg-secondary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white dark:border-[var(--color-whatsapp-panel)]">
                  {itemCount}
                </span>
              )}
            </Link>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-1">
              {isMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden pb-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 animate-in fade-in slide-in-from-top-1 duration-200 absolute w-full left-0 px-4">
            {isHomePage && (
              <form onSubmit={handleSearch} className="mt-4 px-2">
                <div className="relative">
                  <input
                    name="search"
                    type="text"
                    placeholder="Search..."
                    className="w-full bg-gray-100 border-none rounded-xl py-2 pl-10 focus:ring-2 focus:ring-primary/20"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                </div>
              </form>
            )}
            <div className="mt-4 space-y-2 px-2">
              {user ? (
                <>
                  <div className="p-3 bg-gray-50 rounded-xl mb-4">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Account</p>
                    <p className="font-bold text-gray-800">{user.name}</p>
                  </div>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="block p-3 font-semibold text-primary">
                      Admin Dashboard
                    </Link>
                  )}
                  <Link to="/orders" onClick={() => setIsMenuOpen(false)} className="block p-3 font-semibold text-gray-700">
                    My Orders
                  </Link>
                  <button onClick={() => { logout(); setIsMenuOpen(false); }} className="w-full text-left p-3 font-semibold text-secondary">
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="block p-4 bg-primary text-white rounded-xl text-center font-bold">
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
