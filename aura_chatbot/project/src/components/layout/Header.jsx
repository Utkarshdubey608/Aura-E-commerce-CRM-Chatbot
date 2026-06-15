import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaShoppingCart, FaUser, FaSearch, FaBars, FaTimes } from 'react-icons/fa';
import { useCart } from '../../contexts/CartContext';
import { useUser } from '../../contexts/UserContext';

function Header() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { getCartItemsCount } = useCart();
  const { isLoggedIn, user, login, logout } = useUser();
  const navigate = useNavigate();
  
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };
  
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  
  const handleLogin = () => {
    if (!isLoggedIn) {
      login();
    } else {
      logout();
    }
  };
  
  return (
    <header className="bg-white shadow-md sticky top-0 z-40">
      <div className="container-custom py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="text-2xl font-bold text-primary"
            >
              XENOShop
            </motion.div>
          </Link>
          
          {/* Search Bar - hidden on mobile, visible on md and up */}
          <div className="hidden md:flex flex-1 mx-8">
            <form onSubmit={handleSearch} className="w-full max-w-2xl relative">
              <input 
                type="text" 
                placeholder="Search for products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pr-10 py-2"
              />
              <button 
                type="submit" 
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-neutral-500 hover:text-primary"
              >
                <FaSearch />
              </button>
            </form>
          </div>
          
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/products" className="font-medium hover:text-primary transition-colors">
              Products
            </Link>
            
            <Link to="/cart" className="relative">
              <FaShoppingCart className="text-xl hover:text-primary transition-colors" />
              {getCartItemsCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-secondary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {getCartItemsCount()}
                </span>
              )}
            </Link>
            
            <button 
              onClick={handleLogin}
              className="flex items-center space-x-1 hover:text-primary transition-colors"
            >
              <FaUser className="text-xl" />
              <span className="font-medium">{isLoggedIn ? 'Logout' : 'Login'}</span>
            </button>
          </nav>
          
          {/* Mobile Menu Button */}
          <button 
            onClick={toggleMenu}
            className="text-xl md:hidden"
          >
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
        
        {/* Mobile Search - only visible on mobile */}
        <div className="mt-3 md:hidden">
          <form onSubmit={handleSearch} className="relative">
            <input 
              type="text" 
              placeholder="Search for products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pr-10 py-2"
            />
            <button 
              type="submit" 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-neutral-500 hover:text-primary"
            >
              <FaSearch />
            </button>
          </form>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden mt-3 py-3 border-t border-neutral-200"
          >
            <nav className="flex flex-col space-y-3">
              <Link 
                to="/products" 
                className="font-medium hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Products
              </Link>
              
              <Link 
                to="/cart" 
                className="font-medium hover:text-primary transition-colors flex items-center"
                onClick={() => setIsMenuOpen(false)}
              >
                <FaShoppingCart className="mr-2" />
                Cart
                {getCartItemsCount() > 0 && (
                  <span className="ml-2 bg-secondary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {getCartItemsCount()}
                  </span>
                )}
              </Link>
              
              <button 
                onClick={() => {
                  handleLogin();
                  setIsMenuOpen(false);
                }}
                className="font-medium hover:text-primary transition-colors flex items-center"
              >
                <FaUser className="mr-2" />
                {isLoggedIn ? 'Logout' : 'Login'}
              </button>
            </nav>
          </motion.div>
        )}
      </div>
      
      {/* Categories Navigation */}
      <div className="bg-neutral-100 py-2 hidden sm:block">
        <div className="container-custom">
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium">
            {['Electronics', 'Clothing', 'Home & Kitchen', 'Sports & Outdoors', 'Books', 'Toys', 'Beauty'].map((category) => (
              <li key={category}>
                <Link 
                  to={`/products?category=${encodeURIComponent(category)}`}
                  className="hover:text-primary transition-colors"
                >
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}

export default Header;