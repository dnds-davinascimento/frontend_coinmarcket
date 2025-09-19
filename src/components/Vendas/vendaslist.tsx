"use client";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import { MdDelete, MdMoreVert } from "react-icons/md";
import { FiEdit2 } from "react-icons/fi";
import { formatDate } from "@/utils/famatDate";
import { GrFormView } from "react-icons/gr";
import Link from "next/link";
import ModalLancarEntrega from "../Modals/ModalLancarEntrega";

interface Order {
  _id: string;
  emitente: {
    razao_social: string;
    cnpj: string;
  };
  consumidor: {
    nome: string;
    cpf: string;
  };
  valorTotal: number;
  status_venda: string;
  createdAt: string;
  produtos: {
    nome: string;
    quantidade: number;
  }[];
}

export default function OrdersByEmitentList() {
  const { setLoading } = useLoading();
  const { headers } = useAuthHeaders();
 

  const [orders, setOrders] = useState<Order[]>([]);




  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [modalOpenLancarEntrega, setModalOpenLancarEntrega] = useState(false);
  const openModal = () => setModalOpenLancarEntrega(true);



const fetchOrders = useCallback(async () => {
  setLoading(true);
  try {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getByOrderEmitente`, { headers, withCredentials: true });
    setOrders(response.data);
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
  if (headers) fetchOrders();
}, [headers, fetchOrders]);


  const deleteOrder = async (orderId: string) => {
    setLoading(true);
    try {
      await axios.delete(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/orders/${orderId}`, { headers, withCredentials: true });
      Swal.fire("Sucesso!", "Pedido cancelado com sucesso!", "success");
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
    setSelectedOrders(selectedOrders.length === orders.length ? [] : orders.map(o => o._id));
  };

  const allSelected = orders.length > 0 && selectedOrders.length === orders.length;

  const formatStatus = (status) =>
  status
    .replaceAll("_", " ")
    .replace(/\b\w/g, (l) => l.toUpperCase());

  return (
    <div className="w-full p-4 bg-gray-50 rounded-lg shadow-sm">
       <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Lista de Vendas</h1>

    
      </div>
      <div className="mb-4 flex justify-between items-center">
        
        <div className="flex space-x-2">
          {selectedOrders.length > 0 && (
            <button
              onClick={() => {
                Swal.fire({
                  title: "Cancelar selecionados?",
                  text: `${selectedOrders.length} pedidos serão cancelados`,
                  icon: "warning",
                  showCancelButton: true,
                  confirmButtonColor: "#d33",
                  cancelButtonColor: "#3085d6",
                  confirmButtonText: "Sim, cancelar!"
                }).then((result) => {
                  if (result.isConfirmed) {
                    Promise.all(selectedOrders.map(id => deleteOrder(id)));
                  }
                });
              }}
              className="px-3 py-1 bg-red-100 text-red-700 rounded-md text-sm hover:bg-red-200 transition"
            >
              Cancelar ({selectedOrders.length})
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Cliente
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ver
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders.length > 0 ? (
                orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedOrders.includes(order._id)}
                        onChange={() => toggleSelectOrder(order._id)}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatDate(order.createdAt)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{order.consumidor.nome}</div>
                          <div className="text-sm text-gray-500">{order.consumidor.cpf}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-semibold">
                        R$ {order.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order.status_venda === "em análise" ? "bg-yellow-100 text-yellow-800" :
                            order.status_venda === "aprovado_para_pagamento" ? "bg-blue-100 text-blue-800" :
                              order.status_venda === "aguardando_pagamento" ? "bg-orange-100 text-orange-800" :
                                order.status_venda === "pagamento_em_análise" ? "bg-purple-100 text-purple-800" :
                                  order.status_venda === "pagamento_aprovado" ? "bg-green-100 text-green-800" :
                                    order.status_venda === "pedido_separado" ? "bg-indigo-100 text-indigo-800" :
                                      order.status_venda === "pedido_entregue" ? "bg-teal-100 text-teal-800" :
                                        order.status_venda === "recebido_pelo_cliente" ? "bg-green-200 text-green-900" :
                                          "bg-gray-100 text-gray-800"
                          }`}
                      >
                        {formatStatus(order.status_venda)}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {/*            <button
                          onClick={() => deleteOrder(order._id)}
                          className="text-red-600 hover:text-red-900"
                          title="Cancelar pedido"
                        >
                          <MdDelete size={18} />
                        </button> */}

                        <button>
                          <Link href={`/vendaId?id=${order._id}`}>
                            < GrFormView color="#111111" size={20} />
                          </Link>
                        </button>

                        {/*              <button
                          className="text-blue-600 hover:text-blue-900"
                          title="Editar pedido"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          className="text-gray-600 hover:text-gray-900"
                          title="Mais opções"
                        >
                          <MdMoreVert size={18} />
                        </button> */}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                    Nenhum pedido encontrado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <ModalLancarEntrega 
        isOpen={modalOpenLancarEntrega}
        onClose={() => setModalOpenLancarEntrega(false)}
        
      />
    </div>
  );
}