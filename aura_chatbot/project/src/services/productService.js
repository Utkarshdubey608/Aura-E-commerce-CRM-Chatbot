// Mock product data for the e-commerce store
const mockProducts = [
  {
    id: '1',
    title: 'Wireless Bluetooth Headphones',
    price: 79.99,
    description: 'High-quality wireless headphones with noise cancellation, 20-hour battery life, and comfortable over-ear design.',
    category: 'Electronics',
    image: 'https://images.pexels.com/photos/577769/pexels-photo-577769.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.5,
    reviews: 120
  },
  {
    id: '2',
    title: 'Smart Fitness Watch',
    price: 129.99,
    description: 'Track your fitness goals with this smart watch featuring heart rate monitoring, GPS, and water resistance up to 50m.',
    category: 'Electronics',
    image: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.2,
    reviews: 95
  },
  {
    id: '3',
    title: 'Men\'s Casual Shirt',
    price: 34.99,
    description: 'Comfortable cotton casual shirt with modern fit, perfect for everyday wear.',
    category: 'Clothing',
    image: 'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.0,
    reviews: 78
  },
  {
    id: '4',
    title: 'Women\'s Running Shoes',
    price: 89.99,
    description: 'Lightweight and comfortable running shoes with responsive cushioning and breathable mesh upper.',
    category: 'Footwear',
    image: 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.7,
    reviews: 142
  },
  {
    id: '5',
    title: 'Stainless Steel Water Bottle',
    price: 24.99,
    description: 'Double-walled insulated water bottle that keeps drinks cold for 24 hours or hot for 12 hours.',
    category: 'Home & Kitchen',
    image: 'https://images.pexels.com/photos/1188649/pexels-photo-1188649.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.4,
    reviews: 89
  },
  {
    id: '6',
    title: 'Portable Bluetooth Speaker',
    price: 49.99,
    description: 'Waterproof portable speaker with 10-hour battery life and rich, clear sound quality.',
    category: 'Electronics',
    image: 'https://images.pexels.com/photos/1706694/pexels-photo-1706694.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.3,
    reviews: 112
  },
  {
    id: '7',
    title: 'Classic Leather Wallet',
    price: 39.99,
    description: 'Genuine leather wallet with multiple card slots and RFID blocking technology.',
    category: 'Accessories',
    image: 'https://images.pexels.com/photos/2079438/pexels-photo-2079438.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.1,
    reviews: 65
  },
  {
    id: '8',
    title: 'Ceramic Coffee Mug Set',
    price: 29.99,
    description: 'Set of 4 stylish ceramic coffee mugs, microwave and dishwasher safe.',
    category: 'Home & Kitchen',
    image: 'https://images.pexels.com/photos/1566308/pexels-photo-1566308.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.6,
    reviews: 53
  },
  {
    id: '9',
    title: 'Wireless Charging Pad',
    price: 22.99,
    description: 'Fast wireless charging pad compatible with all Qi-enabled devices.',
    category: 'Electronics',
    image: 'https://images.pexels.com/photos/4526407/pexels-photo-4526407.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.0,
    reviews: 87
  },
  {
    id: '10',
    title: 'Yoga Mat',
    price: 19.99,
    description: 'Non-slip, eco-friendly yoga mat with carrying strap, perfect for home workouts.',
    category: 'Sports & Outdoors',
    image: 'https://images.pexels.com/photos/4498362/pexels-photo-4498362.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.2,
    reviews: 71
  },
  {
    id: '11',
    title: 'Digital Kitchen Scale',
    price: 15.99,
    description: 'Precise digital kitchen scale with large LCD display and multiple unit options.',
    category: 'Home & Kitchen',
    image: 'https://images.pexels.com/photos/5765855/pexels-photo-5765855.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.4,
    reviews: 48
  },
  {
    id: '12',
    title: 'Laptop Backpack',
    price: 45.99,
    description: 'Water-resistant backpack with padded laptop compartment and multiple storage pockets.',
    category: 'Accessories',
    image: 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=600',
    rating: 4.7,
    reviews: 104
  }
];

// Simulate API calls with promise delays
export function getProducts() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([...mockProducts]);
    }, 500);
  });
}

export function getProductById(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const product = mockProducts.find(p => p.id === id);
      if (product) {
        resolve({...product});
      } else {
        reject(new Error('Product not found'));
      }
    }, 300);
  });
}

export function getProductsByCategory(category) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const products = mockProducts.filter(p => p.category === category);
      resolve([...products]);
    }, 300);
  });
}

export function searchProductsByQuery(query) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lowercaseQuery = query.toLowerCase();
      const products = mockProducts.filter(
        p => p.title.toLowerCase().includes(lowercaseQuery) || 
             p.description.toLowerCase().includes(lowercaseQuery) ||
             p.category.toLowerCase().includes(lowercaseQuery)
      );
      resolve([...products]);
    }, 300);
  });
}