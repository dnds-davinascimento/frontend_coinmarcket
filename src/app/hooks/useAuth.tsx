"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

type UserType = "customer" | "admin" | "user";
  // Route configuration
  const routeConfig = {
    customer: ["/my-account"],
    admin: ["/painel", "/usuarios", "/produtos", "/categorias","/vendas","/vendaId", "/credenciais", "/clientes", "/entregas", "/entregaId", "/rotas", "/gerenciadorderotas","/rotaId"],
    user: ["/painel" , "/usuarios", "/produtos", "/categorias","/vendas","/vendaId", "/credenciais", "/clientes", "/entregas", "/entregaId", "/rotas", "/gerenciadorderotas", "/rotaId"],
  };

const useAuth = () => {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const checkAuth = () => {
      try {
        // Get auth data from storage
        const isLoggedIn = localStorage.getItem("isLoggedIn");
        const token = localStorage.getItem("token");
        const type = localStorage.getItem("type") as UserType | null;
        const isAdmin = localStorage.getItem("isAdmin") === "true";

        // Redirect unauthenticated users
        if (!isLoggedIn) {
          router.push("/signin");
          return;
        }

        // Determine user type
        const isCustomer = type === "customer";
        const isAdminUser = type === "admin" || isAdmin;
        const isRegularUser = type === "user";

        // Check route access based on user type
        if (isCustomer && !routeConfig.customer.includes(pathname)) {
          router.push("/my-account");
          return;
        }

        if ((isAdminUser || isRegularUser) && !routeConfig.admin.includes(pathname)) {
       
          router.push("/painel");
          return;
        }

      } catch (error) {
        console.error("Authentication check failed:", error);
        // Handle error (e.g., clear invalid auth data)
        localStorage.removeItem("token");
        localStorage.removeItem("isLoggedIn");
        router.push("/signin");
      }
    };

    // Only run on client side
    if (typeof window !== "undefined") {
      checkAuth();
    }
  }, [router, pathname]);
};

export default useAuth;