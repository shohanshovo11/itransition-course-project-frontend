import { useMemo } from "react";
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
  sub?: string;
  userId?: string;
  exp: number;
  email?: string;
  role?: string;
  [key: string]: any;
}

const useDecodeToken = () => {
  const decoded = useMemo(() => {
    const token = localStorage.getItem("token");
    if (!token) return null;

    try {
      const decodedToken = jwtDecode<DecodedToken>(token);
      // Extract user ID from sub claim (which contains the GUID)
      return {
        ...decodedToken,
        id: decodedToken.sub || decodedToken.userId,
      };
    } catch (error) {
      console.error("Invalid token:", error);
      return null;
    }
  }, []);

  return decoded;
};

export default useDecodeToken;
