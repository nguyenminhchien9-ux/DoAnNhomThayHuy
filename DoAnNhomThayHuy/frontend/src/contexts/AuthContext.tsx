import React, { createContext, useContext } from 'react';

interface User {
  name: string;
  role: string;
}

const AuthContext = createContext<any>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 👉 fake user luôn đăng nhập
  const user: User = {
    name: 'Admin Demo',
    role: 'admin',
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: true,
        logout: () => {},
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);