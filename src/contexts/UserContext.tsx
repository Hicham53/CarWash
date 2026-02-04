import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

interface UserContextType {
  user: User | null;
  isUserLoggedIn: boolean;
  users: User[];
  userLogin: (identifier: string, password: string) => Promise<boolean>;
  userRegister: (username: string, name: string, email: string, phone: string, password: string) => Promise<{ success: boolean; message: string }>;
  userLogout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

interface StoredUser extends User {
  password: string;
}

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [users, setUsers] = useState<StoredUser[]>([]);

  useEffect(() => {
    // Load users from localStorage
    const savedUsers = localStorage.getItem('sparklewash_users');
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    }
    
    // Check if user is logged in
    const savedUser = localStorage.getItem('sparklewash_current_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const userLogin = async (identifier: string, password: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const savedUsers = localStorage.getItem('sparklewash_users');
    const allUsers: StoredUser[] = savedUsers ? JSON.parse(savedUsers) : [];
    
    const foundUser = allUsers.find(
      u => (u.email.toLowerCase() === identifier.toLowerCase() || u.username.toLowerCase() === identifier.toLowerCase()) && u.password === password
    );
    
    if (foundUser) {
      const userData: User = {
        id: foundUser.id,
        username: foundUser.username,
        name: foundUser.name,
        email: foundUser.email,
        phone: foundUser.phone,
        createdAt: foundUser.createdAt,
      };
      setUser(userData);
      localStorage.setItem('sparklewash_current_user', JSON.stringify(userData));
      return true;
    }
    return false;
  };

  const userRegister = async (
    username: string,
    name: string, 
    email: string, 
    phone: string, 
    password: string
  ): Promise<{ success: boolean; message: string }> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const savedUsers = localStorage.getItem('sparklewash_users');
    const allUsers: StoredUser[] = savedUsers ? JSON.parse(savedUsers) : [];
    
    // Check if email already exists
    if (allUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: 'Email already registered' };
    }

    // Check if username already exists
    if (allUsers.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return { success: false, message: 'Username already taken' };
    }
    
    const newUser: StoredUser = {
      id: `user_${Date.now()}`,
      username,
      name,
      email,
      phone,
      password,
      createdAt: new Date().toISOString(),
    };
    
    const updatedUsers = [...allUsers, newUser];
    localStorage.setItem('sparklewash_users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    
    // Auto login after registration
    const userData: User = {
      id: newUser.id,
      username: newUser.username,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      createdAt: newUser.createdAt,
    };
    setUser(userData);
    localStorage.setItem('sparklewash_current_user', JSON.stringify(userData));
    
    return { success: true, message: 'Registration successful!' };
  };

  const userLogout = () => {
    setUser(null);
    localStorage.removeItem('sparklewash_current_user');
  };

  return (
    <UserContext.Provider value={{
      user,
      isUserLoggedIn: !!user,
      users: users.map(({ password, ...u }) => u),
      userLogin,
      userRegister,
      userLogout,
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
};
