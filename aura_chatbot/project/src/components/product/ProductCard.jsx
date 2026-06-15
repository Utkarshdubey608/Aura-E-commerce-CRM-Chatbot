import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaStar, FaCartPlus } from 'react-icons/fa';
import { useCart } from '../../contexts/CartContext';

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { id, title, price, image, rating, category } = product;
  
  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
  };
  
  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className="card h-full flex flex-col"
    >
      <Link to={`/products/${id}`} className="flex flex-col h-full">
        <div className="relative aspect-w-1 aspect-h-1 overflow-hidden">
          <img 
            src={image} 
            alt={title}
            className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-2 left-2">
            <span className="bg-neutral-800 bg-opacity-70 text-white text-xs px-2 py-1 rounded">
              {category}
            </span>
          </div>
        </div>
        
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="text-neutral-800 font-medium mb-2 line-clamp-2 h-12">{title}</h3>
          
          <div className="flex items-center mb-2">
            <div className="flex text-secondary mr-2">
              {[...Array(5)].map((_, i) => (
                <FaStar
                  key={i}
                  className={i < Math.floor(rating) ? 'text-secondary' : 'text-neutral-300'}
                  size={14}
                />
              ))}
            </div>
            <span className="text-sm text-neutral-600">{rating}</span>
          </div>
          
          <div className="mt-auto flex items-center justify-between">
            <span className="text-neutral-900 font-bold">₹{price.toFixed(2)}</span>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleAddToCart}
              className="bg-primary text-white p-2 rounded-full hover:bg-primary-dark transition-colors"
            >
              <FaCartPlus size={16} />
            </motion.button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default ProductCard;