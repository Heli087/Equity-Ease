import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Menu, X, Sun, Moon, TrendingUp, LogOut } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // 🔥 Common style for all nav links
    const navStyle = ({ isActive }) =>
        `px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ease-in-out
         text-gray-700 dark:text-gray-300
         hover:text-blue-600 hover:scale-110 hover:bg-gray-100 dark:hover:bg-gray-800
         ${isActive ? "text-blue-600 font-bold scale-110 bg-gray-100 dark:bg-gray-800" : ""}`;

    return (
        <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 transition-colors duration-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">

                    {/* Logo */}
                    <div className="flex">
                        <Link to="/" className="flex-shrink-0 flex items-center">
                            <TrendingUp className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                            <span className="ml-2 text-xl font-bold text-gray-900 dark:text-white">
                                Equity Ease
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">

                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-full text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition"
                        >
                            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                        </button>

                        {user ? (
                            <>
                                <NavLink to="/dashboard" className={navStyle}>Dashboard</NavLink>
                                <NavLink to="/portfolio" className={navStyle}>Portfolio</NavLink>
                                <NavLink to="/transactions" className={navStyle}>Transactions</NavLink>
                                <NavLink to="/watchlist" className={navStyle}>Watchlist</NavLink>
                                <NavLink to="/analysis" className={navStyle}>Analysis</NavLink>

                                <div className="ml-3 flex items-center">
                                    <span className="mr-4 text-sm font-medium text-gray-700 dark:text-gray-200">
                                        {user.fullName}
                                    </span>

                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center space-x-1 text-gray-500 hover:text-red-600 px-3 py-2 rounded-md text-sm font-medium transition"
                                    >
                                        <LogOut className="h-4 w-4" />
                                        <span>Logout</span>
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <NavLink to="/login" className={navStyle}>Login</NavLink>
                                <NavLink
                                    to="/register"
                                    className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-all duration-300 hover:bg-blue-700 hover:scale-105"
                                >
                                    Get Started
                                </NavLink>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="-mr-2 flex items-center sm:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
                        >
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="sm:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
                    <div className="pt-2 pb-3 space-y-1">
                        {user ? (
                            <>
                                <NavLink to="/dashboard" className="block px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800">Dashboard</NavLink>
                                <NavLink to="/portfolio" className="block px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800">Portfolio</NavLink>
                                <NavLink to="/transactions" className="block px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800">Transactions</NavLink>
                                <NavLink to="/analysis" className="block px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800">Analysis</NavLink>
                                <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-red-600 hover:bg-gray-100 dark:hover:bg-gray-800">
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <NavLink to="/login" className="block px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800">Login</NavLink>
                                <NavLink to="/register" className="block px-3 py-2 text-blue-600 hover:bg-gray-100 dark:hover:bg-gray-800">Register</NavLink>
                            </>
                        )}

                        <div className="px-3 py-2">
                            <button
                                onClick={toggleTheme}
                                className="flex items-center space-x-2 text-gray-500 dark:text-gray-400"
                            >
                                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;