"use client";
import Breadcrumb from "@/components/Common/Breadcrumb";
import Link from "next/link";
import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { useLoading } from "@/app/context/LoaderContext";
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/features/userSlice";
import { fetchCart } from "@/redux/features/cart-slice";
import { AppDispatch } from "@/redux/store";
import { ResponseError } from "@/types/responseError";


const Signin = () => {
  const dispatch = useDispatch<AppDispatch>();

  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsLoading(true);
    setError(null);
    try {
const response = await axios.post(
  `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/login`,
  { email, password },
  { withCredentials: true }
);

      
      
      const user = response.data.user;
      dispatch(setUser({

        id: user.id,
        name: user.name,
        email: user.email,
        thumbnail_url: user.thumbnail_url || "",
        type: user.type,
        user_store_id: user.user_store_id,
        statusCustomer: user.statusCustomer || "",
        isAdmin: user.isAdmin,
        isCustomer: user.isCustomer,
        typeCustomer: user.typeCustomer || "",
        isUser: user.isUser,
        isLoggedIn: true,
        cargoUser: user.cargoUser || "",
      }));
       const user_store_id = response.data.user.user_store_id || "";
      
      localStorage.setItem("type", response.data.user.type);
      localStorage.setItem("typeCustomer", response.data.user.typeCustomer || "");
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("name", response.data.user.name);
      localStorage.setItem("thumbnail_url", response.data.user.thumbnail_url || "");
      localStorage.setItem("email", response.data.user.email);
      localStorage.setItem("id", response.data.user.id);
      localStorage.setItem("user_store_id", user_store_id);
      localStorage.setItem("isAdmin", response.data.user.isAdmin  || false);
      localStorage.setItem("statusCustomer", response.data.user.statusCustomer ||   "");
      localStorage.setItem("cargoUser", response.data.user.cargoUser || "");


      Swal.fire({
        icon: "success",
        title: "Login efetuado com sucesso!",
        showConfirmButton: false,
        timer: 1500,
      });

      const type = response.data.user.type;
      if (type === "admin" || type === "user") {
        router.push("/painel");
      }if (type === "customer") {
        dispatch(fetchCart());
        setTimeout(() => {
        router.push("/");;
        }
        , 2000);
       
      }
    } catch (error) {
      
      setIsLoading(false);
      if (isResponseError(error)) {
        setError(error.response?.data?.msg || "Erro desconhecido");
      } else {
        setError("Ocorreu um erro ao fazer login. Tente novamente.");
      }
    }
  };

  return (
    <>
      <Breadcrumb title={"Login"} pages={["Login"]} />
      <section className="overflow-hidden py-20 bg-gray-2">
        <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
          <div className="max-w-[570px] w-full mx-auto rounded-xl bg-white shadow-1 p-4 sm:p-7.5 xl:p-11">
            <div className="text-center mb-11">
              <h2 className="font-semibold text-xl sm:text-2xl xl:text-heading-5 text-dark mb-1.5">
                Faça login na sua conta
              </h2>
              <p>Insira seus dados abaixo</p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-5">
                <label htmlFor="email" className="block mb-2.5">
                  Email <span className="text-red">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Seu email"
                  className="rounded-lg border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-3 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                  required
                />
              </div>

              <div className="mb-5">
                <label htmlFor="password" className="block mb-2.5">
                  Senha <span className="text-red">*</span>
                </label>
                <input
                  type="password"
                  name="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Sua senha"
                  autoComplete="current-password"
                  className="rounded-lg border border-gray-3 bg-gray-1 placeholder:text-dark-5 w-full py-3 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                  required
                  minLength={6}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full flex justify-center font-medium text-white bg-dark py-3 px-6 rounded-lg ease-out duration-200 hover:bg-blue mt-7.5 ${
                  isLoading ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {isLoading ? "Entrando..." : "Entrar na conta"}
              </button>

              <div className="text-center mt-4">
                <Link
                  href="/forgot-password"
                  className="text-dark-4 ease-out duration-200 hover:text-dark"
                >
                  Esqueceu sua senha?
                </Link>
              </div>

              <p className="text-center mt-6">
                Ainda não tem uma conta? 
                <Link
                  href="/signup"
                  className="text-dark ease-out duration-200 hover:text-blue pl-2"
                >
                  Cadastre-se agora!
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default Signin;

