import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Cookies from "js-cookie";
const withAuth = (WrappedComponent) => {
  return (props) => {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(null);
    const [isMounted, setIsMounted] = useState(false);
    useEffect(() => {
      setIsMounted(true);
      if (typeof window !== "undefined") {
        const authToken = Cookies.get("AUTH_TOKEN");
        const sessionIsAuthenticated = sessionStorage.getItem("isAuthenticated");
        if (!sessionIsAuthenticated || !authToken) {
          router.push("/config/login");
        } else {
          setIsAuthenticated(true);
        }
      }
    }, [router]);
    if (!isMounted) {
      return null;
    }
    if (isAuthenticated === null || !isAuthenticated) {
      return null;
    }

    const authToken = Cookies.get("AUTH_TOKEN");
    return <WrappedComponent {...props} token={authToken} />;
  };
};
export default withAuth;
