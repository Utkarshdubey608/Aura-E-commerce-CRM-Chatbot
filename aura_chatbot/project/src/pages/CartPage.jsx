import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaTrash, FaArrowRight, FaShoppingBag } from 'react-icons/fa';
import { useCart } from '../contexts/CartContext';

function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponDiscount, setCouponDiscount] = useState(0);
  
  const handleQuantityChange = (cartItemId, newQuantity) => {
    updateQuantity(cartItemId, parseInt(newQuantity));
  };
  
  const handleRemoveItem = (cartItemId) => {
    removeFromCart(cartItemId);
  };
  
  const applyCoupon = () => {
    // Mock coupon logic
    if (couponCode.toUpperCase() === 'DISCOUNT20') {
      setCouponApplied(true);
      setCouponDiscount(getCartTotal() * 0.2);
    } else {
      setCouponApplied(false);
      setCouponDiscount(0);
    }
  };
  
  const subTotal = getCartTotal();
  const shipping = subTotal > 50 ? 0 : 5.99;
  const total = subTotal + shipping - couponDiscount;
  
  if (cartItems.length === 0) {
    return (
      <div className="container-custom py-12">
        <div className="text-center py-16">
          <div className="flex justify-center mb-4">
            <FaShoppingBag className="text-4xl text-neutral-400" />
          </div>
          <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
          <p className="text-neutral-600 mb-6">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container-custom py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-8">Your Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6">
              <div className="hidden sm:grid grid-cols-12 gap-4 mb-4 text-sm font-semibold text-neutral-600">
                <div className="col-span-6">Product</div>
                <div className="col-span-2 text-center">Price</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-right">Total</div>
              </div>
              
              {/* Cart Items List */}
              <div className="divide-y divide-neutral-200">
                {cartItems.map((item) => (
                  <motion.div 
                    key={item.cartItemId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
                  >
                    {/* Product Info */}
                    <div className="col-span-6 flex items-center">
                      <div className="w-16 h-16 flex-shrink-0 mr-4">
                        <img 
                          src={item.image} 
                          alt={item.title}
                          className="w-full h-full object-cover rounded"
                        />
                      </div>
                      <div>
                        <Link 
                          to={`/products/${item.id}`}
                          className="font-medium text-neutral-800 hover:text-primary transition-colors line-clamp-2"
                        >
                          {item.title}
                        </Link>
                        <button
                          onClick={() => handleRemoveItem(item.cartItemId)}
                          className="text-xs text-danger hover:text-danger-dark flex items-center mt-1"
                        >
                          <FaTrash className="mr-1" size={10} />
                          Remove
                        </button>
                      </div>
                    </div>
                    
                    {/* Price */}
                    <div className="sm:col-span-2 text-center flex items-center justify-between">
                      <span className="sm:hidden font-medium">Price:</span>
                      <span>₹{item.price.toFixed(2)}</span>
                    </div>
                    
                    {/* Quantity */}
                    <div className="sm:col-span-2 text-center flex items-center justify-between">
                      <span className="sm:hidden font-medium">Quantity:</span>
                      <div>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.cartItemId, e.target.value)}
                          className="w-16 py-1 px-2 border border-neutral-300 rounded-md text-center"
                        />
                      </div>
                    </div>
                    
                    {/* Total */}
                    <div className="sm:col-span-2 text-right flex items-center justify-between">
                      <span className="sm:hidden font-medium">Total:</span>
                      <span className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              {/* Cart Actions */}
              <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <Link to="/products" className="text-primary hover:text-primary-dark transition-colors">
                  ← Continue Shopping
                </Link>
                
                <button
                  onClick={clearCart}
                  className="btn bg-neutral-200 hover:bg-neutral-300 text-neutral-800"
                >
                  Clear Cart
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md overflow-hidden sticky top-24">
            <div className="p-6">
              <h2 className="text-lg font-bold mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-neutral-600">Subtotal</span>
                  <span className="font-medium">₹{subTotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-neutral-600">Shipping</span>
                  <span className="font-medium">
                    {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                
                {couponApplied && (
                  <div className="flex justify-between text-success">
                    <span>Discount</span>
                    <span>-₹{couponDiscount.toFixed(2)}</span>
                  </div>
                )}
                
                <div className="border-t border-neutral-200 pt-3 flex justify-between font-bold">
                  <span>Total</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
              </div>
              
              {/* Coupon Code */}
              <div className="mb-6">
                <label htmlFor="coupon" className="block text-sm font-medium text-neutral-700 mb-1">
                  Coupon Code
                </label>
                <div className="flex">
                  <input
                    type="text"
                    id="coupon"
                    placeholder="Enter code"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 input rounded-r-none"
                  />
                  <button
                    onClick={applyCoupon}
                    className="bg-neutral-200 hover:bg-neutral-300 text-neutral-800 px-3 rounded-r-md border border-neutral-300 border-l-0"
                  >
                    Apply
                  </button>
                </div>
                {couponApplied && (
                  <p className="text-success text-sm mt-1">Coupon applied successfully!</p>
                )}
                {couponCode && !couponApplied && (
                  <p className="text-danger text-sm mt-1">Invalid coupon code</p>
                )}
                <p className="text-xs text-neutral-500 mt-1">Try "DISCOUNT20" for 20% off</p>
              </div>
              
              {/* Checkout Button */}
              <Link to="/checkout">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full btn btn-primary py-3 flex items-center justify-center"
                >
                  Proceed to Checkout
                  <FaArrowRight className="ml-2" />
                </motion.button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;