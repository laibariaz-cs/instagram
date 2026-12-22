
import { createContext, useState } from "react";

// User ka shared context create kiya
export const UserContext = createContext();

// Provider component
function UserProvider({ children }) {

  // Refresh ke baad bhi localStorage se user load hoga
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || null;
    } catch (error) {
      return null;
    }
  });

  // Login ke baad user save karna
  const loginUser = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  // Logout par user clear karna
  const logoutUser = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        loginUser,
        logoutUser
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export default UserProvider;
