"use client";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import { formatDate } from "@/utils/famatDate";
import { GrFormView } from "react-icons/gr";
import Link from "next/link";
import ModalLancarEntrega from "../Modals/ModalLancarEntrega";


interface EntregaResumo {
  _id: string;
  sequencia: number;
  consumidor_nome: string;
  numero_nf: string;
  status_entrega: 'pendente' | 'em_transporte' | 'entregue' | 'devolvido' | 'cancelada';
  data_entrega?: string;
  createdAt: string;
}

export default function EntregaByEmitentList() {
  const { setLoading } = useLoading();
  const { headers } = useAuthHeaders();
  const [entregas, setEntregas] = useState<EntregaResumo[]>([]);
    const userType = localStorage.getItem("type");
    const userId = localStorage.getItem("id");
   
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [modalOpenLancarEntrega, setModalOpenLancarEntrega] = useState(false);
const [filtros, setFiltros] = useState({
  data: "",
  sequencia: "",
  numero_nf: "",
  status: "pendente"
});

const [queryFiltros, setQueryFiltros] = useState(filtros);


  const openModal = () => setModalOpenLancarEntrega(true);
const fetchOrders = useCallback(async () => {
  setLoading(true);
  try {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getEntregas`,
      {
        headers: {
          ...headers,
          typeUser: userType || "",
          userId: userId || ""
        },
        params: queryFiltros,
        withCredentials: true
      }
    );
    setEntregas(response.data);
  } catch (error: any) {
    Swal.fire({
      icon: "error",
      text: error.response?.data?.msg || "Erro ao carregar pedidos",
      customClass: {
        confirmButton: "bg-red-500 text-white hover:bg-red-600",
      },
    });
  } finally {
    setLoading(false);
  }
}, [headers, setLoading, queryFiltros, userType, userId]);


useEffect(() => {
  if (headers) fetchOrders();
}, [headers, queryFiltros]);



  const CancelarEntrega = async (entregaId: string) => {
    setLoading(true);
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/cancelarEntrega/${entregaId}`,
        { headers, withCredentials: true });
      Swal.fire("Sucesso!", "Pedido cancelado com sucesso!", "success");
      // Atualiza a lista de entregas após o cancelamento
      fetchOrders();
    } catch (error: any) {
      Swal.fire("Erro!", error.response?.data?.msg || "Falha ao cancelar", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectOrder = (id: string) => {
    setSelectedOrders(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    setSelectedOrders(selectedOrders.length === entregas.length ? [] : entregas.map(o => o._id));
  };

  const allSelected = entregas.length > 0 && selectedOrders.length === entregas.length;

  const formatStatus = (status) =>
    status
      .replaceAll("_", " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
  /* função para fechar Modal e e chamar fetchOrders */
  const closeModal = () => {
    setModalOpenLancarEntrega(false);
    fetchOrders();
  };

  // Mapeamento de cores por status
  const statusStyles: Record<string, string> = {
    pendente: "bg-yellow-100 text-yellow-700",
    em_transporte: "bg-blue-100 text-blue-700",
    entregue: "bg-green-100 text-green-700",
    devolvido: "bg-orange-100 text-orange-700",
    cancelada: "bg-red-100 text-red-700",
  };

  return (
    <div className="w-full p-4 bg-gray-50 rounded-lg shadow-sm">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Lista de Entregas</h1>

        <button
          onClick={openModal}
          className="bg-blue text-white px-4 py-2 rounded-md hover:bg-blue transition duration-300"
        >
          Lançar Entrega
        </button>

      </div>
 <div className="mb-4 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
  {/* Botão cancelar */}
  <div className="flex space-x-2">
    {selectedOrders.length > 0 && (
      <button
        onClick={() => {
          Swal.fire({
            title: "Cancelar selecionados?",
            text: `${selectedOrders.length} pedidos serão cancelados`,
            icon: "warning",
            showCancelButton: true,
            customClass: {
              confirmButton: "bg-red-500 text-white hover:bg-red-600",
              cancelButton: "bg-gray-300 text-gray-800 hover:bg-gray-400",
            },
          }).then((result) => {
            if (result.isConfirmed) {
              Promise.all(selectedOrders.map(id => CancelarEntrega(id)));
            }
          });
        }}
        className="px-3 py-1 bg-red-100 text-red-700 rounded-md text-sm hover:bg-red-200 transition"
      >
        Cancelar ({selectedOrders.length})
      </button>
    )}
  </div>

  {/* Filtros */}
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2 w-full">
    <input
      type="date"
      value={filtros.data}
      onChange={(e) => setFiltros({ ...filtros, data: e.target.value })}
      className="border p-2 rounded w-full"
    />
    <input
      type="number"
      placeholder="Sequência"
      value={filtros.sequencia}
      onChange={(e) => setFiltros({ ...filtros, sequencia: e.target.value })}
      className="border p-2 rounded w-full"
    />
    <input
      type="text"
      placeholder="NF"
      value={filtros.numero_nf}
      onChange={(e) => setFiltros({ ...filtros, numero_nf: e.target.value })}
      className="border p-2 rounded w-full"
    />
    <select
      value={filtros.status}
      onChange={(e) => setFiltros({ ...filtros, status: e.target.value })}
      className="border p-2 rounded w-full"
    >
      <option value="">Todos Status</option>
      <option value="pendente">Pendente</option>
      <option value="em_transporte">Em transporte</option>
      <option value="entregue">Entregue</option>
      <option value="cancelada">Cancelada</option>
    </select>
<button
  onClick={() => setQueryFiltros(filtros)}
  className="bg-blue text-white px-3 rounded w-full md:w-auto"
>
  Filtrar
</button>


  </div>
</div>

      <div className="overflow-auto rounded-md border border-gray-200">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100 text-gray-700 text-sm">
            <tr>
              <th className="p-3">
                <input type="checkbox" onChange={toggleSelectAll} checked={allSelected} />
              </th>
              <th className="p-3">Cliente</th>
              <th className="p-3">SQ</th>
              <th className="p-3">NF</th>
              <th className="p-3">Status</th>
              <th className="p-3">Entregue em</th>
              <th className="p-3">Criado em</th>
              <th className="p-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {entregas.map((entrega, idx) => (
              <tr key={entrega._id} className="border-t text-sm hover:bg-gray-50">
                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={selectedOrders.includes(entrega._id)}
                    onChange={() => toggleSelectOrder(entrega._id)}
                  />
                </td>
                <td className="p-3">{entrega.consumidor_nome}</td>
                <td className="p-3">{entrega.sequencia}</td>
                <td className="p-3">{entrega.numero_nf}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${statusStyles[entrega.status_entrega] || "bg-gray-200 text-gray-800"
                      }`}
                  >
                    {formatStatus(entrega.status_entrega)}
                  </span>
                </td>
                <td className="p-3">
                  {entrega.data_entrega ? formatDate(entrega.data_entrega) : '--'}
                </td>
                <td className="p-3">{formatDate(entrega.createdAt)}</td>
                <td className="p-3 space-x-2">
                  <button>
                    <Link href={`/entregaId?id=${entrega._id}`}>
                      < GrFormView color="#111111" size={20} />
                    </Link>
                  </button>
                  {/*    <button className="text-yellow-500 hover:text-yellow-700">
              <FiEdit2 />
            </button> */}
                  {/*   <button
              onClick={() => CancelarEntrega(entrega._id)}
              className="text-red-500 hover:text-red-700"
            >
              <MdDelete />
            </button> */}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>



      <ModalLancarEntrega
        isOpen={modalOpenLancarEntrega}
        onClose={closeModal}

      />
    </div>
  );
}