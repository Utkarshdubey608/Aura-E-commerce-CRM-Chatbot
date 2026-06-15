import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaStar, FaShoppingCart, FaArrowLeft } from 'react-icons/fa';
import { useProducts } from '../contexts/ProductContext';
import { useCart } from '../contexts/CartContext';
import ProductCard from '../components/product/ProductCard';

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchProductById, products, loading: productsLoading } = useProducts();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  
  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        const data = await fetchProductById(id);
        setProduct(data);
        setLoading(false);
        
        // Scroll to top
        window.scrollTo(0, 0);
      } catch (err) {
        setError('Failed to load product details');
        setLoading(false);
      }
    };
    
    loadProduct();
  }, [id, fetchProductById]);
  
  // Find related products when product data is available
  useEffect(() => {
    if (product && !productsLoading) {
      const related = products
        .filter(p => p.category === product.category && p.id !== product.id)
        .slice(0, 4);
      setRelatedProducts(related);
    }
  }, [product, products, productsLoading]);
  
  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value > 0) {
      setQuantity(value);
    }
  };
  
  const handleAddToCart = () => {
    if (product) {
      addToCart(product, quantity);
    }
  };
  
  if (loading) {
    return (
      <div className="container-custom py-12 flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (error || !product) {
    return (
      <div className="container-custom py-12 text-center">
        <h2 className="text-2xl font-bold text-neutral-800 mb-4">Product Not Found</h2>
        <p className="text-neutral-600 mb-6">{error || "We couldn't find the product you're looking for."}</p>
        <Link to="/products" className="btn btn-primary">
          Browse Products
        </Link>
      </div>
    );
  }
  
  return (
    <div className="container-custom py-8">
      {/* Breadcrumb */}
      <div className="mb-6">
        <button 
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-neutral-600 hover:text-primary transition-colors"
        >
          <FaArrowLeft className="mr-2" /> Back
        </button>
      </div>
      
      {/* Product Details */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
          {/* Product Image */}
          <div className="flex justify-center items-center">
            <motion.img
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              src={product.image}
              alt={product.title}
              className="max-h-96 w-auto object-contain"
            />
          </div>
          
          {/* Product Info */}
          <div className="flex flex-col">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-2">
                <span className="bg-neutral-100 text-neutral-800 text-sm font-medium px-2.5 py-0.5 rounded">
                  {product.category}
                </span>
              </div>
              
              <h1 className="text-2xl md:text-3xl font-bold text-neutral-800 mb-2">
                {product.title}
              </h1>
              
              <div className="flex items-center mb-4">
                <div className="flex text-secondary mr-2">
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      className={i < Math.floor(product.rating) ? 'text-secondary' : 'text-neutral-300'}
                    />
                  ))}
                </div>
                <span className="text-neutral-600">{product.rating} ({product.reviews} reviews)</span>
              </div>
              
              <div className="text-2xl font-bold text-neutral-900 mb-4">
                ₹{product.price.toFixed(2)}
              </div>
              
              <div className="mb-6">
                <p className="text-neutral-600">{product.description}</p>
              </div>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-24">
                  <label htmlFor="quantity" className="block text-sm font-medium text-neutral-700 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    id="quantity"
                    min="1"
                    value={quantity}
                    onChange={handleQuantityChange}
                    className="input py-2"
                  />
                </div>
                
                <div className="flex-1">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleAddToCart}
                    className="w-full flex items-center justify-center btn btn-primary py-3"
                  >
                    <FaShoppingCart className="mr-2" />
                    Add to Cart
                  </motion.button>
                </div>
              </div>
              
              <div className="border-t border-neutral-200 pt-4">
                <h3 className="font-semibold mb-2">Product Details:</h3>
                <ul className="text-neutral-600 space-y-1">
                  <li>Category: {product.category}</li>
                  <li>Rating: {product.rating}/5</li>
                  <li>Reviews: {product.reviews}</li>
                  <li>In Stock: Yes</li>
                  <li>Shipping: Free</li>
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      
      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relatedProduct, index) => (
              <motion.div
                key={relatedProduct.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <ProductCard product={relatedProduct} />
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetailPage;