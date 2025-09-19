"use client";
import Breadcrumb from "@/components/Common/Breadcrumb";
import Link from "next/link";
import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { useLoading } from "@/app/context/LoaderContext";
import { ResponseError } from "@/types/responseError";


const ForgotPassword = () => {
  const { setLoading } = useLoading();
  const [email, setEmail] = useState("");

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

    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/forgotpassword`,
        { email },
        { withCredentials: true }
      );


      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Email enviado com sucesso!",
          text: "Verifique sua caixa de entrada para redefinir sua senha.",
          customClass: {
            confirmButton: 'bg-blue-500 text-white',
          },
        });
        setLoading(false);
        router.push("/signin");
      } else {
        throw new Error("Erro ao enviar email");
      }

      setLoading(false);
      setError("");




    } catch (error) {

      setLoading(false);
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          title: "Erro ao enviar email",
          text: error.response?.data?.msg || "Erro desconhecido",
          customClass: {
            confirmButton: 'bg-red-500 text-white',
          },
        });
        setError(error.response?.data?.msg || "Erro desconhecido");
      } else {
        Swal.fire({
          icon: "error",
          title: "Erro ao enviar email",
          text: "Ocorreu um erro ao enviar o email. Tente novamente.",
          customClass: {
            confirmButton: 'bg-red-500 text-white',
          },
        });
        setError("Ocorreu um erro ao enviar o email. Tente novamente.");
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
                Recuperar Senha!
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



              <button
                type="submit"
                className="w-full bg-blue text-white rounded-lg py-3 px-5 font-semibold hover:bg-blue-dark transition-colors duration-200"
              >
                Enviar Email
              </button>

              <div className="text-center mt-4">
                <Link
                  href="/signin"
                  className="text-dark-4 ease-out duration-200 hover:text-dark"
                >
                  Voltar para o login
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

export default ForgotPassword;

