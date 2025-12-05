import { useRouter } from "next/router";
import { useEffect } from "react";
import Cookies from "js-cookie";

const Logout = () => {
  const router = useRouter();

  useEffect(() => {
    sessionStorage.removeItem("isAuthenticated");
    Cookies.remove("AUTH_TOKEN");
    sessionStorage.removeItem("authType");
    router.push("/config/login");
  }, [router]);

  return null;
};
export default Logout;
