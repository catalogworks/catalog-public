import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";

const AuthMiddleware = ({ children }) => {
  const { checkCachedLogin } = useAuth();

  useEffect(() => {
    // console.log('auth middleware loaded')
    checkCachedLogin();
  }, []);

  return <>{children}</>;
};

export default AuthMiddleware;
