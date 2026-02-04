import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Admin {
  id: string;
  username: string;
  role: 'super_admin' | 'admin';
}

interface AdminContextType {
  admin: Admin | null;
  isAdminLoggedIn: boolean;
  adminLogin: (username: string, password: string) => Promise<boolean>;
  adminLogout: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

// Admin credentials - separate from users
const ADMIN_CREDENTIALS = [
  { id: 'admin_001', username: 'admin', password: 'admin@2024', role: 'super_admin' as const },
  { id: 'admin_002', username: 'manager', password: 'manager@2024', role: 'admin' as const },
];

export const AdminProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<Admin | null>(null);

  useEffect(() => {
    const savedAdmin = localStorage.getItem('sparklewash_admin');
    if (savedAdmin) {
      setAdmin(JSON.parse(savedAdmin));
    }
  }, []);

  const adminLogin = async (username: string, password: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const foundAdmin = ADMIN_CREDENTIALS.find(
      a => a.username === username && a.password === password
    );
    
    if (foundAdmin) {
      const adminData: Admin = {
        id: foundAdmin.id,
        username: foundAdmin.username,
        role: foundAdmin.role,
      };
      setAdmin(adminData);
      localStorage.setItem('sparklewash_admin', JSON.stringify(adminData));
      return true;
    }
    return false;
  };

  const adminLogout = () => {
    setAdmin(null);
    localStorage.removeItem('sparklewash_admin');
  };

  return (
    <AdminContext.Provider value={{
      admin,
      isAdminLoggedIn: !!admin,
      adminLogin,
      adminLogout,
    }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
};
