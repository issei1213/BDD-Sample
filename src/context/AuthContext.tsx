import { createContext, useReducer, useEffect, type ReactNode } from "react";
import type { AuthState, AuthAction } from "../types/auth";
import { mockUsers } from "../mocks/users";

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
};

const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case "LOGIN":
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
      };
    case "LOGOUT":
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
      };
    case "INITIALIZE":
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        isLoading: false,
      };
    default:
      return state;
  }
};

interface AuthContextType extends AuthState {
  login: (userId: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize auth state from localStorage on mount
  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) {
      const user = mockUsers.find((u) => u.id === storedUserId);
      if (user) {
        dispatch({ type: "INITIALIZE", payload: user });
        return;
      }
    }
    dispatch({ type: "INITIALIZE", payload: null });
  }, []);

  const login = (userId: string) => {
    const user = mockUsers.find((u) => u.id === userId);
    if (user) {
      localStorage.setItem("userId", user.id);
      dispatch({ type: "LOGIN", payload: user });
    }
  };

  const logout = () => {
    localStorage.removeItem("userId");
    dispatch({ type: "LOGOUT" });
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
