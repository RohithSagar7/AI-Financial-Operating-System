import React, {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

  // START WITH NULL USER
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const token =
      localStorage.getItem('token');

    const userData =
      localStorage.getItem('user');

    if (token && userData) {

      setUser(
        JSON.parse(userData)
      );
    }

    setLoading(false);

  }, []);

  // LOGIN
  const login = (userData, token) => {

    localStorage.setItem(
      'token',
      token
    );

    localStorage.setItem(
      'user',
      JSON.stringify(userData)
    );

    setUser(userData);
  };

  // LOGOUT
  const logout = () => {

    localStorage.clear();

    setUser(null);

    window.location.href = '/login';
  };

  return (

    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading
      }}
    >

      {children}

    </AuthContext.Provider>
  );
};

export const useAuth = () =>
  useContext(AuthContext);