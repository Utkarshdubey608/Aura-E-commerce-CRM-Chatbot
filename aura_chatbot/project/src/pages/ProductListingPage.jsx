import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaFilter, FaTimes, FaSearch } from 'react-icons/fa';
import ProductCard from '../components/product/ProductCard';
import { useProducts } from '../contexts/ProductContext';

function ProductListingPage() {
  const location = useLocation();
  const { products, categories, loading } = useProducts();
  
  // State for filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [minRating, setMinRating] = useState('');
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  // Get search params from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryParam = params.get('category');
    const searchParam = params.get('search');
    
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
    
    if (searchParam) {
      setSearchQuery(searchParam);
    }
  }, [location.search]);
  
  // Apply filters
  useEffect(() => {
    if (loading) return;
    
    const filtered = products.filter((product) => {
      // Filter by search query
      const matchesSearch = !searchQuery || 
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Filter by category
      const matchesCategory = !selectedCategory || 
        product.category === selectedCategory;
      
      // Filter by price range
      const matchesMinPrice = !priceRange.min || 
        product.price >= parseFloat(priceRange.min);
      const matchesMaxPrice = !priceRange.max || 
        product.price <= parseFloat(priceRange.max);
      
      // Filter by rating
      const matchesRating = !minRating || 
        product.rating >= parseFloat(minRating);
      
      return matchesSearch && matchesCategory && matchesMinPrice && matchesMaxPrice && matchesRating;
    });
    
    setFilteredProducts(filtered);
  }, [products, searchQuery, selectedCategory, priceRange, minRating, loading]);
  
  const handleSearch = (e) => {
    e.preventDefault();
    // Already handled by the useEffect
  };
  
  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setPriceRange({ min: '', max: '' });
    setMinRating('');
  };
  
  const toggleFilters = () => {
    setIsFilterOpen(!isFilterOpen);
  };
  
  return (
    <div className="container-custom py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">
        {selectedCategory ? `₹{selectedCategory} Products` : 'All Products'}
      </h1>
      
      {/* Search and Filter Controls */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <form onSubmit={handleSearch} className="flex-1">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10 w-full"
            />
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
          </div>
        </form>
        
        <button 
          onClick={toggleFilters}
          className="md:hidden btn btn-primary flex items-center justify-center gap-2"
        >
          <FaFilter />
          <span>Filters</span>
        </button>
        
        {/* Desktop Filters - Always visible on md screens and up */}
        <div className="hidden md:flex items-center gap-4">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          
          <select
            value={minRating}
            onChange={(e) => setMinRating(e.target.value)}
            className="input"
          >
            <option value="">Rating</option>
            <option value="4">4+ Stars</option>
            <option value="3">3+ Stars</option>
            <option value="2">2+ Stars</option>
            <option value="1">1+ Stars</option>
          </select>
          
          <button 
            onClick={clearFilters}
            className="btn bg-neutral-200 hover:bg-neutral-300 text-neutral-800"
          >
            Clear Filters
          </button>
        </div>
      </div>
      
      {/* Mobile Filters - Only visible when toggled */}
      {isFilterOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-white p-4 rounded-lg shadow-md mb-6"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Filters</h3>
            <button onClick={toggleFilters}>
              <FaTimes />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Price Range
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                  className="input w-1/2"
                  min="0"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                  className="input w-1/2"
                  min="0"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1">
                Minimum Rating
              </label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="input"
              >
                <option value="">Any Rating</option>
                <option value="4">4+ Stars</option>
                <option value="3">3+ Stars</option>
                <option value="2">2+ Stars</option>
                <option value="1">1+ Stars</option>
              </select>
            </div>
            
            <button
              onClick={clearFilters}
              className="btn bg-neutral-200 hover:bg-neutral-300 text-neutral-800 w-full"
            >
              Clear Filters
            </button>
          </div>
        </motion.div>
      )}
      
      {/* Results Count */}
      <div className="mb-6">
        <p className="text-neutral-600">
          Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
        </p>
      </div>
      
      {/* Product Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-60">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-12">
          <h3 className="text-xl font-semibold mb-2">No products found</h3>
          <p className="text-neutral-600 mb-4">Try adjusting your search or filter criteria</p>
          <button 
            onClick={clearFilters}
            className="btn btn-primary"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductListingPage;