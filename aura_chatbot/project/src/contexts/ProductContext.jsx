import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getProducts, getProductById } from '../services/productService';

const ProductContext = createContext();

export function useProducts() {
  return useContext(ProductContext);
}

export function ProductProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getProducts();
      setProducts(data);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(data.map(product => product.category))];
      setCategories(uniqueCategories);
      
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch products');
      setLoading(false);
    }
  }, []);
  
  const fetchProductById = useCallback(async (id) => {
    try {
      return await getProductById(id);
    } catch (err) {
      setError('Failed to fetch product details');
      return null;
    }
  }, []);
  
  const searchProducts = useCallback((query, filters = {}) => {
    if (!query && Object.keys(filters).length === 0) return products;
    
    return products.filter(product => {
      // Search by query
      const matchesQuery = !query || 
        product.title.toLowerCase().includes(query.toLowerCase()) || 
        product.description.toLowerCase().includes(query.toLowerCase());
      
      // Filter by category
      const matchesCategory = !filters.category || 
        product.category === filters.category;
      
      // Filter by price range
      const matchesPriceRange = 
        (!filters.minPrice || product.price >= filters.minPrice) && 
        (!filters.maxPrice || product.price <= filters.maxPrice);
      
      // Filter by rating
      const matchesRating = !filters.minRating || 
        product.rating >= filters.minRating;
      
      return matchesQuery && matchesCategory && matchesPriceRange && matchesRating;
    });
  }, [products]);
  
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);
  
  const value = {
    products,
    categories,
    loading,
    error,
    fetchProductById,
    searchProducts
  };
  
  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}