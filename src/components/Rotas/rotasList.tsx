"use client";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import { MdDelete } from "react-icons/md";
import { GrFormView } from "react-icons/gr";
import Link from "next/link";

interface Rota {
  _id: string;
  numero: string;
  data: string;
  status: string;
  motorista: { nome: string; id: string };
  veiculo: { nome: string; placa: string };
  entregas: { nome: string; status_entrega: string }[];
}
interface ResponseError {
  response?: { data?: { msg?: string } };
}
interface Motorista {
  email: string;
  name: string;
  _id: string;
}

export default function RotasList() {
  const { setLoading } = useLoading();
  const { headers } = useAuthHeaders();

  const [rotas, setRotas] = useState<Rota[]>([]);
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const userType = localStorage.getItem("type");
  const userId = localStorage.getItem("id");
  const UserCargo = localStorage.getItem("cargoUser");
  const [selectedRotas, setSelectedRotas] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    data: "",
    status: "pendente",
    motorista: "",
  });


  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }

  const fetchRotas = async () => {


    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.data) params.append("data", filters.data);
      if (filters.status) params.append("status", filters.status);
      if (filters.motorista) params.append("motorista", filters.motorista);

      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/listarRotas?${params.toString()}`,
        {
          headers: { ...headers, typeUser: userType || "", userId: userId || "" },
          withCredentials: true,
        }
      );
      setRotas(res.data);
    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro desconhecido",
          customClass: {
            container: "swal-wide",
            confirmButton: "bg-blue-500 text-white hover:bg-blue-600",
          },
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (headers) fetchRotas();
  }, [headers]);

  const toggleSelectRota = (id: string) => {
    setSelectedRotas((prev) =>
      prev.includes(id) ? prev.filter((rotaId) => rotaId !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    setSelectedRotas((prev) =>
      prev.length === rotas.length ? [] : rotas.map((r) => r._id)
    );
  };

  const allSelected = rotas.length > 0 && selectedRotas.length === rotas.length;
  const statusStyles: Record<string, string> = {
    pendente: "bg-yellow-100 text-yellow-700",
    em_transporte: "bg-blue-100 text-blue-700",
    concluida: "bg-green-100 text-green-700",
    devolvido: "bg-orange-100 text-orange-700",
    cancelada: "bg-red-100 text-red-700",
  };

  const formatDate = (dateString: string) => {
    const [year, month, day] = dateString.split("T")[0].split("-");
    return `${day}/${month}/${year}`;
  };
  const fetchMotoristas = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get<Motorista[]>(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getMotoristas`, { headers, withCredentials: true });
      setMotoristas(response.data);
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        text: error.response?.data?.msg || "Erro ao carregar pedidos",

      });
    } finally {
      setLoading(false);
    }
  }, [headers, setLoading]);
  useEffect(() => {
    fetchMotoristas();
  }, [fetchMotoristas]);

  /* função para cancelar RotaID */
  const cancelarRotaId = async (id: string) => {
    const userCargo = localStorage.getItem("cargoUser");
    /* se o cargo for Motorista não permitir  */
    if (userCargo === "Motorista") {
      Swal.fire({
        icon: "error",
        text: "Você não tem permissão para cancelar rotas.",
        customClass: {
          container: "swal-wide",
          confirmButton: "bg-red-500 text-white hover:bg-red-600",
        },

      });
      return;
    }
    const result = await Swal.fire({
      title: "Tem certeza?",
      text: "Você não poderá reverter isso!",
      icon: "warning",
      showCancelButton: true,
      customClass: {
        container: "swal-wide",
        confirmButton: "bg-red-500 text-white hover:bg-red-600",
        cancelButton: "bg-gray-500 text-white hover:bg-gray-600",
      },
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Sim, cancelar!",
      cancelButtonText: "Cancelar",
    });
    /* perguntar qual status o usuario quer deixar a entrega */
 
    if (result.isConfirmed) {
    const statusResult = await Swal.fire({
      title: "Selecione o status da entrega",
      input: "select",
      inputOptions: {
        pendente: "Pendente",
        cancelada: "Cancelada",
        devolvido: "Devolvido",
        entregue: "Entregue",
      },
      customClass: {
        container: "swal-wide",
        confirmButton: "bg-green-500 text-white hover:bg-green-600",
        cancelButton: "bg-red-500 text-white hover:bg-red-600",

      },

      inputPlaceholder: "Selecione o status",
      showCancelButton: true,
      inputValidator: (value) => {
        return new Promise((resolve) => {
          if (value) {
            resolve("");
          } else {
            resolve("Você precisa selecionar um status");
          }
        });
      },
    });

      setLoading(true);
      try {
        await axios.put(
          `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/cancelarRotaId/${id}`,
          {
            status_entrega: statusResult.value,
          },
          {
            headers: { ...headers, typeUser: userType || "", userId: userId || "" },
            withCredentials: true,
          }
        );
        Swal.fire("Cancelado!", "A rota foi cancelada.", "success");
        fetchRotas();
      } catch (error) {
        
        if (isResponseError(error)) {
          Swal.fire({
            icon: "error",
            text: error.response?.data?.msg || "Erro desconhecido",
          });
        }
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="w-full p-4 space-y-4">
      {/* Filtros */}
      <div className="bg-white shadow rounded-lg p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
        <input
          type="date"
          value={filters.data}
          onChange={(e) => setFilters({ ...filters, data: e.target.value })}
          className="border rounded px-2 py-1"
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="border rounded px-2 py-1"
        >
          <option value="">Status</option>
          <option value="pendente">Pendente</option>
          <option value="concluida">Concluída</option>
          <option value="cancelada">Cancelada</option>
        </select>

        {/* SELEC PARA DEFINIR O MOTORISTA */}

        {UserCargo !== "Motorista" && (
          <select
            value={filters.motorista}
            onChange={(e) => setFilters({ ...filters, motorista: e.target.value })}
            className="border rounded px-2 py-1"
          >
            <option value="">Motorista</option>
            {motoristas.map((motorista) => (
              <option key={motorista._id} value={motorista._id}>
                {motorista.name}
              </option>
            ))}
          </select>
        )}

        <button
          onClick={fetchRotas}
          className="bg-blue-500 text-white px-3 py-1 rounded"
        >
          Buscar
        </button>
      </div>


      {/* Lista */}
      <div className="overflow-hidden bg-white rounded-lg shadow">
        <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 250px)" }}>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 text-blue-600"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Número</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Motorista</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Veículo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Entregas</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rotas.length > 0 ? (
                rotas.map((rota) => (
                  <tr key={rota._id}>
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedRotas.includes(rota._id)}
                        onChange={() => toggleSelectRota(rota._id)}
                        className="h-4 w-4 text-blue-600"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{rota.numero}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{formatDate(rota.data)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{rota.motorista.nome}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{rota.veiculo.nome} - {rota.veiculo.placa}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{rota.entregas.length}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${statusStyles[rota.status] || "bg-gray-200 text-gray-800"
                          }`}
                      >
                        {rota.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        <Link href={`/rotaId?id=${rota._id}`}>
                          <GrFormView color="#111111" size={20} />
                        </Link>
                        <button 
                          onClick={() => cancelarRotaId(rota._id)}
                          className="text-red-600 hover:text-red-900" title="Excluir">
                          <MdDelete className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-4 text-center text-sm text-gray-500">
                    Nenhuma rota encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
