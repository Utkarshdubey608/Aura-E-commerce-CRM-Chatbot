import { createContext, useContext, useState, useCallback } from 'react';

const UserContext = createContext();

export function useUser() {
  return useContext(UserContext);
}

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  const initializeUser = useCallback(() => {
    // In a real app, this would check for stored auth tokens
    // For demo purposes, we'll create a mock user
    const mockUser = {
      id: 'user123',
      name: 'John Doe',
      email: 'john.doe@example.com',
      avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
      address: {
        street: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        zipCode: '12345',
        country: 'USA'
      }
    };
    
    // For demo, user will be logged out by default
    setUser(null);
    setIsLoggedIn(false);
  }, []);
  
  const login = useCallback((email, password) => {
    // Mock login for demo
    const mockUser = {
      id: 'user123',
      name: 'John Doe',
      email: email || 'john.doe@example.com',
      avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300',
      address: {
        street: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        zipCode: '12345',
        country: 'USA'
      }
    };
    
    setUser(mockUser);
    setIsLoggedIn(true);
    return true;
  }, []);
  
  const logout = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
  }, []);
  
  const value = {
    user,
    isLoggedIn,
    initializeUser,
    login,
    logout
  };
  
  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}