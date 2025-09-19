"use client";

import { ResponseError } from "@/types/responseError";
import { useSearchParams } from "next/navigation";
import { useEffect, useState,useRef } from "react";
import Swal from "sweetalert2";
import axios from "axios";

function isResponseError(error: unknown): error is ResponseError {
  return (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as ResponseError).response?.data?.msg === "string"
  );
}

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const hasValidated = useRef(false);
  const token = searchParams.get("token");

  const [isValid, setIsValid] = useState<null | boolean>(null);
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");

  const validateToken = async () => {
    try {
      const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/validatetoken?token=${token}`);
      const data = res.data;
      

      if (res.status === 200 ) {
        Swal.fire({
          icon: "success",
          title: "Token válido!",
          text: "Você pode redefinir sua senha.",
          customClass: {
           confirmButton: 'bg-blue-500 text-white',
          },
        });
        setIsValid(true);
      }else {
        Swal.fire({
          icon: "error",
          title: "Token inválido ou expirado",
          text: data.msg || "Erro desconhecido",
            customClass: {
            confirmButton: 'bg-blue-500 text-white',
          }
        });
        setIsValid(false);
      }
    } catch (error) {
      
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          title: "Token inválido ou expirado",
          text: error.response?.data?.msg || "Erro desconhecido",
          customClass: {
            confirmButton: 'bg-red-500 text-white',
          }
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Erro inesperado",
          text: "Tente novamente mais tarde.",
          customClass: {
            confirmButton: 'bg-red-500 text-white',
          }
        });
      }
      setIsValid(false);
    }
  };


useEffect(() => {
  if (hasValidated.current) return;
  hasValidated.current = true;

  if (token && token.length > 0) {
    validateToken();
  }
}, [token]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword) return;

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/resetpassword`,
        { token, newPassword },
        { withCredentials: true }
      );

      if (response.status === 200) {
        setMsg("Senha redefinida com sucesso!");
        Swal.fire({
          icon: "success",
          title: "Senha redefinida!",
          text: "Você pode fazer login agora.",
          customClass: {
            popup: "bg-white text-dark shadow-lg rounded-lg p-6",
          },
        });
        setTimeout(() => {
          window.location.href = "/signin";
        }, 2000);
      }
    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          title: "Erro ao redefinir senha",
          text: error.response?.data?.msg || "Erro desconhecido",
        });
        setMsg(error.response?.data?.msg || "Erro ao redefinir senha.");
      } else {
        Swal.fire({
          icon: "error",
          title: "Erro inesperado",
          text: "Tente novamente mais tarde.",
        });
        setMsg("Erro inesperado ao redefinir senha.");
      }
    }
  };

  // LOADING
  if (isValid === null) return (
    <p className="text-center mt-10 text-gray-600">
      Validando token...
    </p>
  );

  // TOKEN INVÁLIDO
  if (isValid === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white p-6 rounded-lg shadow text-center">
          <p className="text-red-600 text-lg font-medium">
            Token inválido ou expirado. Solicite novamente.
          </p>
          <div className="mt-6">
            <a href="/forgot-password" className="text-blue-600 hover:underline">
              Voltar para recuperação de senha
            </a>
            <br />
            <a href="/signin" className="text-blue-600 hover:underline mt-2">
              Voltar para o login
            </a>
          </div>
        </div>
      </div>
    );
  }

  // FORM
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white p-6 rounded-lg shadow flex flex-col">
        <h1 className="text-2xl font-bold mb-6 text-center">Redefinir Senha</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="password"
            placeholder="Nova senha"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 transition"
          >
            Redefinir
          </button>
        </form>

        {msg && (
          <p className={`mt-6 text-center font-medium ${
            msg.includes("sucesso") ? "text-green-600" : "text-red-600"
          }`}>
            {msg}
          </p>
        )}
      </div>
    </div>
  );
}
