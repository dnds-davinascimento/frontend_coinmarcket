"use client";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Swal from 'sweetalert2';
import { useAuthHeaders } from "@/app/hooks/useAuthHeaders";
import { useLoading } from "@/app/context/LoaderContext";
interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}
const Credenciais = () => {
  const { setLoading } = useLoading();
  const { headers } = useAuthHeaders();
  const id = headers.id;
  const [apiURL, setApiURL] = useState<string>("");
  const [serie, setSerie] = useState<string>("");
  const [codeFilial, setCodeFilial] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [id_credential, setIdCredential] = useState<string>("");

  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }
  const fetchCredenciais = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getIdealSoftwareCredentials`, { headers, withCredentials: true });
      const credenciais = response.data.credenciais;

      if (!credenciais) return;
      setApiURL(credenciais[0]?.api || "");
      setSerie(credenciais[0]?.serie || "");
      setCodeFilial(credenciais[0]?.codFilial || "");
      setPassword(credenciais[0]?.senha || "");
      setIdCredential(credenciais[0]?._id || "");
      setLoading(false);

    } catch (error) {
      // Verifica se o erro possui uma resposta com a mensagem específica do backend
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",

          text: error.response?.data?.msg || "Erro desconhecido",
        });
      }
    }
  }, [headers, setLoading]);
  useEffect(() => {
    if (id) {
      fetchCredenciais();
    }
  }, [id, fetchCredenciais]);


  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    /* verificar se ja tem um id_credencial se estiver vai bater em uma rota de editar se não vai criar */
    if (id_credential) {

      try {
        const response = await axios.put(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/updateIdealSoftwareCredentials/${id_credential}`, {
          id: id_credential,
          api: apiURL,
          serie: serie,
          codFilial: codeFilial,
          senha: password,
        }, { headers, withCredentials: true });
        if (response.status === 201) {
          Swal.fire({
            title: "Credenciais Atualizadas",
            text: "As credenciais foram atualizadas com sucesso.",
            icon: "success",
            confirmButtonText: "OK",
          });
          setLoading(false);
          fetchCredenciais();
        }
      } catch (error) {
        // Verifica se o erro possui uma resposta com a mensagem específica do backend
        if (isResponseError(error)) {
          Swal.fire({
            icon: "error",
            text: error.response?.data?.msg || "Erro desconhecido",
          });
        }
        setLoading(false);
      }
    } else {
      try {
        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/IdealSoftwareCredentials`,
          {
            apiURL,
            serie,
            codeFilial,
            password,
          },
          { headers }
        );



        if (response.status === 201) {
          Swal.fire({
            icon: "success",
            title: "Credenciais salvas com sucesso!",
            showConfirmButton: false,
            timer: 1500,
          });
          setLoading(false);
          fetchCredenciais();
        }
      } catch {
        Swal.fire({
          icon: "error",
          title: "Erro ao salvar credenciais",
          text: "Ocorreu um erro, tente novamente.",
        });
        setLoading(false);
      }
    }

  };



  return (
    <div className="max-w-lg mx-auto p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md">
      <h2 className="text-2xl font-semibold mb-6 text-center dark:text-white">Credenciais Ideal Software</h2>
      <form onSubmit={handleSave}>
        <div className="mb-4">
          <label htmlFor="apiURL" className="block text-gray-700 dark:text-gray-300">URL da API:</label>
          <input
            type="text"
            id="apiURL"
            value={apiURL}
            onChange={(e) => setApiURL(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:border-blue-300 dark:bg-gray-700 dark:text-white"
            required
          />
        </div>

        <div className="mb-4">
          <label htmlFor="serie" className="block text-gray-700 dark:text-gray-300">Série:</label>
          <input
            type="text"
            id="serie"
            value={serie}
            onChange={(e) => setSerie(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:border-blue-300 dark:bg-gray-700 dark:text-white"
            required
          />
        </div>

        <div className="mb-4">
          <label htmlFor="codeFilial" className="block text-gray-700 dark:text-gray-300">Código da Filial:</label>
          <input
            type="text"
            id="codeFilial"
            value={codeFilial}
            onChange={(e) => setCodeFilial(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:border-blue-300 dark:bg-gray-700 dark:text-white"
            required
          />
        </div>

        <div className="mb-4">
          <label htmlFor="password" className="block text-gray-700 dark:text-gray-300">Senha:</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring focus:border-blue-300 dark:bg-gray-700 dark:text-white"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
            >
              {showPassword ? "Esconder" : "Mostrar"}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 focus:outline-none focus:bg-blue-600"
        >
          Salvar Credenciais
        </button>
      </form>
    </div>
  );
};

export default Credenciais;

