import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCheck, FaCreditCard, FaPaypal } from 'react-icons/fa';
import { useCart } from '../contexts/CartContext';

function CheckoutPage() {
  const navigate = useNavigate();
  const { cartItems, getCartTotal, clearCart } = useCart();
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'US',
    paymentMethod: 'credit-card',
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: ''
  });
  
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  
  // Calculate order summary
  const subTotal = getCartTotal();
  const shipping = subTotal > 50 ? 0 : 5.99;
  const tax = subTotal * 0.08; // 8% tax rate
  const total = subTotal + shipping + tax;
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear error when field is edited
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: '' });
    }
  };
  
  const validateForm = () => {
    const errors = {};
    
    // Basic validation
    if (!formData.firstName.trim()) errors.firstName = 'First name is required';
    if (!formData.lastName.trim()) errors.lastName = 'Last name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email is invalid';
    }
    if (!formData.address.trim()) errors.address = 'Address is required';
    if (!formData.city.trim()) errors.city = 'City is required';
    if (!formData.state.trim()) errors.state = 'State is required';
    if (!formData.zipCode.trim()) errors.zipCode = 'ZIP code is required';
    
    // Payment validation
    if (formData.paymentMethod === 'credit-card') {
      if (!formData.cardNumber.trim()) {
        errors.cardNumber = 'Card number is required';
      } else if (!/^\d{16}$/.test(formData.cardNumber.replace(/\s/g, ''))) {
        errors.cardNumber = 'Card number must be 16 digits';
      }
      
      if (!formData.cardName.trim()) errors.cardName = 'Name on card is required';
      if (!formData.expiryDate.trim()) {
        errors.expiryDate = 'Expiry date is required';
      } else if (!/^\d{2}\/\d{2}$/.test(formData.expiryDate)) {
        errors.expiryDate = 'Expiry date must be in MM/YY format';
      }
      
      if (!formData.cvv.trim()) {
        errors.cvv = 'CVV is required';
      } else if (!/^\d{3,4}$/.test(formData.cvv)) {
        errors.cvv = 'CVV must be 3 or 4 digits';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setIsSubmitting(true);
      
      // Simulate order processing
      setTimeout(() => {
        setIsSubmitting(false);
        setOrderComplete(true);
        
        // Clear cart after successful order
        clearCart();
        
        // Redirect to home after a delay
        setTimeout(() => {
          navigate('/');
        }, 5000);
      }, 2000);
    }
  };
  
  if (cartItems.length === 0 && !orderComplete) {
    // Redirect to cart if cart is empty and order is not complete
    navigate('/cart');
    return null;
  }
  
  if (orderComplete) {
    return (
      <div className="container-custom py-12">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6 text-center">
            <div className="w-16 h-16 mx-auto bg-success rounded-full flex items-center justify-center mb-4">
              <FaCheck className="text-white text-2xl" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-800 mb-2">Order Confirmed!</h2>
            <p className="text-neutral-600 mb-6">
              Your order has been placed successfully. We've sent a confirmation email to {formData.email}.
            </p>
            <div className="mb-6 p-4 bg-neutral-50 rounded-lg">
              <p className="font-medium">Order #: {Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}</p>
              <p className="text-neutral-600">Total: ${total.toFixed(2)}</p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="btn btn-primary"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container-custom py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-8">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Checkout Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6">
              <h2 className="text-lg font-bold mb-4">Shipping Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-neutral-700 mb-1">
                    First Name*
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    className={`input ${formErrors.firstName ? 'border-danger' : ''}`}
                  />
                  {formErrors.firstName && (
                    <p className="text-danger text-xs mt-1">{formErrors.firstName}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-neutral-700 mb-1">
                    Last Name*
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    className={`input ${formErrors.lastName ? 'border-danger' : ''}`}
                  />
                  {formErrors.lastName && (
                    <p className="text-danger text-xs mt-1">{formErrors.lastName}</p>
                  )}
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1">
                    Email Address*
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`input ${formErrors.email ? 'border-danger' : ''}`}
                  />
                  {formErrors.email && (
                    <p className="text-danger text-xs mt-1">{formErrors.email}</p>
                  )}
                </div>
                
                <div className="md:col-span-2">
                  <label htmlFor="address" className="block text-sm font-medium text-neutral-700 mb-1">
                    Address*
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className={`input ${formErrors.address ? 'border-danger' : ''}`}
                  />
                  {formErrors.address && (
                    <p className="text-danger text-xs mt-1">{formErrors.address}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-neutral-700 mb-1">
                    City*
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className={`input ${formErrors.city ? 'border-danger' : ''}`}
                  />
                  {formErrors.city && (
                    <p className="text-danger text-xs mt-1">{formErrors.city}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="state" className="block text-sm font-medium text-neutral-700 mb-1">
                    State/Province*
                  </label>
                  <input
                    type="text"
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className={`input ${formErrors.state ? 'border-danger' : ''}`}
                  />
                  {formErrors.state && (
                    <p className="text-danger text-xs mt-1">{formErrors.state}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="zipCode" className="block text-sm font-medium text-neutral-700 mb-1">
                    ZIP Code*
                  </label>
                  <input
                    type="text"
                    id="zipCode"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    className={`input ${formErrors.zipCode ? 'border-danger' : ''}`}
                  />
                  {formErrors.zipCode && (
                    <p className="text-danger text-xs mt-1">{formErrors.zipCode}</p>
                  )}
                </div>
                
                <div>
                  <label htmlFor="country" className="block text-sm font-medium text-neutral-700 mb-1">
                    Country*
                  </label>
                  <select
                    id="country"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="input"
                  >
                    <option value="US">United States</option>
                    <option value="CA">Canada</option>
                    <option value="UK">United Kingdom</option>
                    <option value="AU">Australia</option>
                  </select>
                </div>
              </div>
              
              <h2 className="text-lg font-bold mb-4">Payment Method</h2>
              
              <div className="mb-6">
                <div className="flex items-center space-x-4 mb-4">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="credit-card"
                      checked={formData.paymentMethod === 'credit-card'}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <span className={`w-5 h-5 rounded-full border ${formData.paymentMethod === 'credit-card' ? 'border-primary bg-primary' : 'border-neutral-300'} flex items-center justify-center mr-2`}>
                      {formData.paymentMethod === 'credit-card' && (
                        <span className="w-2 h-2 rounded-full bg-white"></span>
                      )}
                    </span>
                    <span className="flex items-center">
                      <FaCreditCard className="mr-2" />
                      Credit Card
                    </span>
                  </label>
                  
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="paypal"
                      checked={formData.paymentMethod === 'paypal'}
                      onChange={handleInputChange}
                      className="sr-only"
                    />
                    <span className={`w-5 h-5 rounded-full border ${formData.paymentMethod === 'paypal' ? 'border-primary bg-primary' : 'border-neutral-300'} flex items-center justify-center mr-2`}>
                      {formData.paymentMethod === 'paypal' && (
                        <span className="w-2 h-2 rounded-full bg-white"></span>
                      )}
                    </span>
                    <span className="flex items-center">
                      <FaPaypal className="mr-2" />
                      PayPal
                    </span>
                  </label>
                </div>
                
                {formData.paymentMethod === 'credit-card' && (
                  <div className="space-y-4 border border-neutral-200 rounded-lg p-4">
                    <div>
                      <label htmlFor="cardNumber" className="block text-sm font-medium text-neutral-700 mb-1">
                        Card Number*
                      </label>
                      <input
                        type="text"
                        id="cardNumber"
                        name="cardNumber"
                        placeholder="1234 5678 9012 3456"
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        className={`input ${formErrors.cardNumber ? 'border-danger' : ''}`}
                      />
                      {formErrors.cardNumber && (
                        <p className="text-danger text-xs mt-1">{formErrors.cardNumber}</p>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="cardName" className="block text-sm font-medium text-neutral-700 mb-1">
                        Name on Card*
                      </label>
                      <input
                        type="text"
                        id="cardName"
                        name="cardName"
                        value={formData.cardName}
                        onChange={handleInputChange}
                        className={`input ${formErrors.cardName ? 'border-danger' : ''}`}
                      />
                      {formErrors.cardName && (
                        <p className="text-danger text-xs mt-1">{formErrors.cardName}</p>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="expiryDate" className="block text-sm font-medium text-neutral-700 mb-1">
                          Expiry Date*
                        </label>
                        <input
                          type="text"
                          id="expiryDate"
                          name="expiryDate"
                          placeholder="MM/YY"
                          value={formData.expiryDate}
                          onChange={handleInputChange}
                          className={`input ${formErrors.expiryDate ? 'border-danger' : ''}`}
                        />
                        {formErrors.expiryDate && (
                          <p className="text-danger text-xs mt-1">{formErrors.expiryDate}</p>
                        )}
                      </div>
                      
                      <div>
                        <label htmlFor="cvv" className="block text-sm font-medium text-neutral-700 mb-1">
                          CVV*
                        </label>
                        <input
                          type="text"
                          id="cvv"
                          name="cvv"
                          placeholder="123"
                          value={formData.cvv}
                          onChange={handleInputChange}
                          className={`input ${formErrors.cvv ? 'border-danger' : ''}`}
                        />
                        {formErrors.cvv && (
                          <p className="text-danger text-xs mt-1">{formErrors.cvv}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                
                {formData.paymentMethod === 'paypal' && (
                  <div className="border border-neutral-200 rounded-lg p-4 text-center">
                    <p className="text-neutral-600 mb-2">
                      You will be redirected to PayPal to complete your payment.
                    </p>
                    <img 
                      src="https://images.pexels.com/photos/5082581/pexels-photo-5082581.jpeg?auto=compress&cs=tinysrgb&w=600" 
                      alt="PayPal" 
                      className="h-10 mx-auto"
                    />
                  </div>
                )}
              </div>
              
              <div className="flex justify-end">
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  disabled={isSubmitting}
                  className="btn btn-primary min-w-[150px]"
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                      Processing...
                    </span>
                  ) : (
                    'Place Order'
                  )}
                </motion.button>
              </div>
            </div>
          </form>
        </div>
        
        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md overflow-hidden sticky top-24">
            <div className="p-6">
              <h2 className="text-lg font-bold mb-4">Order Summary</h2>
              
              <div className="max-h-60 overflow-y-auto mb-4">
                {cartItems.map((item) => (
                  <div key={item.cartItemId} className="flex items-center py-2 border-b border-neutral-200 last:border-b-0">
                    <div className="w-12 h-12 flex-shrink-0 mr-3">
                      <img 
                        src={item.image} 
                        alt={item.title}
                        className="w-full h-full object-cover rounded"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-neutral-800 truncate">{item.title}</p>
                      <p className="text-xs text-neutral-500">Qty: {item.quantity}</p>
                    </div>
                    <div className="text-sm font-medium text-neutral-800 ml-2">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-neutral-600">Subtotal</span>
                  <span className="font-medium">${subTotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-neutral-600">Shipping</span>
                  <span className="font-medium">
                    {shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-neutral-600">Tax</span>
                  <span className="font-medium">${tax.toFixed(2)}</span>
                </div>
                
                <div className="border-t border-neutral-200 pt-3 flex justify-between font-bold">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;