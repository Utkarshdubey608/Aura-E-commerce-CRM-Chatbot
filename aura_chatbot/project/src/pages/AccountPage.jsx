import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUser, FaShoppingBag, FaHeart, FaAddressCard, FaSignOutAlt, FaSignInAlt } from 'react-icons/fa';
import { useUser } from '../contexts/UserContext';

function AccountPage() {
  const navigate = useNavigate();
  const { user, isLoggedIn, login, logout } = useUser();
  const [activeTab, setActiveTab] = useState('profile');
  
  // Login form state
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: ''
  });
  
  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setLoginForm({ ...loginForm, [name]: value });
  };
  
  const handleLogin = (e) => {
    e.preventDefault();
    login(loginForm.email);
  };
  
  const handleLogout = () => {
    logout();
  };
  
  if (!isLoggedIn) {
    return (
      <div className="container-custom py-12">
        <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6">
            <h1 className="text-2xl font-bold mb-6 text-center">Sign In</h1>
            
            <form onSubmit={handleLogin}>
              <div className="mb-4">
                <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={loginForm.email}
                  onChange={handleLoginChange}
                  className="input"
                  required
                />
              </div>
              
              <div className="mb-6">
                <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  className="input"
                  required
                />
              </div>
              
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full btn btn-primary py-3 flex items-center justify-center"
              >
                <FaSignInAlt className="mr-2" />
                Sign In
              </motion.button>
            </form>
            
            <div className="mt-4 text-center">
              <p className="text-sm text-neutral-600">
                For demo purposes, you can sign in with any email.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container-custom py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-8">My Account</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6 flex flex-col items-center">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-24 h-24 rounded-full object-cover mb-4"
              />
              <h3 className="font-bold text-lg">{user.name}</h3>
              <p className="text-neutral-600 text-sm mb-6">{user.email}</p>
              
              <div className="w-full space-y-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full text-left px-4 py-2 rounded-md flex items-center ${activeTab === 'profile' ? 'bg-primary text-white' : 'hover:bg-neutral-100'}`}
                >
                  <FaUser className="mr-3" />
                  Profile
                </button>
                
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full text-left px-4 py-2 rounded-md flex items-center ${activeTab === 'orders' ? 'bg-primary text-white' : 'hover:bg-neutral-100'}`}
                >
                  <FaShoppingBag className="mr-3" />
                  Orders
                </button>
                
                <button
                  onClick={() => setActiveTab('wishlist')}
                  className={`w-full text-left px-4 py-2 rounded-md flex items-center ${activeTab === 'wishlist' ? 'bg-primary text-white' : 'hover:bg-neutral-100'}`}
                >
                  <FaHeart className="mr-3" />
                  Wishlist
                </button>
                
                <button
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full text-left px-4 py-2 rounded-md flex items-center ${activeTab === 'addresses' ? 'bg-primary text-white' : 'hover:bg-neutral-100'}`}
                >
                  <FaAddressCard className="mr-3" />
                  Addresses
                </button>
                
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 rounded-md flex items-center text-danger hover:bg-neutral-100"
                >
                  <FaSignOutAlt className="mr-3" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="md:col-span-3">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="p-6">
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-xl font-bold mb-6">Profile Information</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={user.name.split(' ')[0]}
                        className="input"
                        readOnly
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={user.name.split(' ')[1] || ''}
                        className="input"
                        readOnly
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={user.email}
                        className="input"
                        readOnly
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value="(555) 123-4567"
                        className="input"
                        readOnly
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      className="btn btn-primary"
                      onClick={() => alert('This is a demo account. Profile editing is not available.')}
                    >
                      Edit Profile
                    </button>
                  </div>
                </div>
              )}
              
              {activeTab === 'orders' && (
                <div>
                  <h2 className="text-xl font-bold mb-6">My Orders</h2>
                  
                  <div className="border border-neutral-200 rounded-lg overflow-hidden">
                    <div className="grid grid-cols-12 bg-neutral-50 p-3 text-sm font-medium text-neutral-700 border-b border-neutral-200">
                      <div className="col-span-2">Order #</div>
                      <div className="col-span-3">Date</div>
                      <div className="col-span-3">Status</div>
                      <div className="col-span-2">Total</div>
                      <div className="col-span-2">Actions</div>
                    </div>
                    
                    <div className="divide-y divide-neutral-200">
                      {[
                        { id: '1001', date: '2023-06-15', status: 'Delivered', total: 79.99 },
                        { id: '1002', date: '2023-05-22', status: 'Delivered', total: 129.99 },
                        { id: '1003', date: '2023-04-10', status: 'Delivered', total: 49.98 }
                      ].map((order) => (
                        <div key={order.id} className="grid grid-cols-12 p-3 text-sm items-center">
                          <div className="col-span-2 font-medium">#{order.id}</div>
                          <div className="col-span-3">{order.date}</div>
                          <div className="col-span-3">
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-success-light text-success-dark">
                              {order.status}
                            </span>
                          </div>
                          <div className="col-span-2">₹{order.total.toFixed(2)}</div>
                          <div className="col-span-2">
                            <button
                              className="text-primary hover:text-primary-dark transition-colors text-sm"
                              onClick={() => alert('Order details are not available in this demo.')}
                            >
                              View
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              {activeTab === 'wishlist' && (
                <div>
                  <h2 className="text-xl font-bold mb-6">My Wishlist</h2>
                  
                  <div className="text-center py-8">
                    <p className="text-neutral-600 mb-4">Your wishlist is empty.</p>
                    <button
                      onClick={() => navigate('/products')}
                      className="btn btn-primary"
                    >
                      Browse Products
                    </button>
                  </div>
                </div>
              )}
              
              {activeTab === 'addresses' && (
                <div>
                  <h2 className="text-xl font-bold mb-6">My Addresses</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="border border-neutral-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="font-semibold">Default Address</h3>
                        <div>
                          <button
                            className="text-primary hover:text-primary-dark text-sm"
                            onClick={() => alert('Address editing is not available in this demo.')}
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                      
                      <address className="not-italic text-neutral-600">
                        <p>{user.name}</p>
                        <p>{user.address.street}</p>
                        <p>{user.address.city}, {user.address.state} {user.address.zipCode}</p>
                        <p>{user.address.country}</p>
                      </address>
                    </div>
                    
                    <div className="border border-dashed border-neutral-300 rounded-lg p-4 flex items-center justify-center">
                      <button
                        className="text-primary hover:text-primary-dark flex items-center"
                        onClick={() => alert('Adding new addresses is not available in this demo.')}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                        </svg>
                        Add New Address
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccountPage;