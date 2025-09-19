"use client";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import React from "react";
import ModalCreatUsers from "../Modals/ModalCreatUsers";
import ModalEditCliente from "../Modals/ModalEditCliente";
import { MdDelete } from "react-icons/md";
import { FaUserEdit } from "react-icons/fa";
import { RiVerifiedBadgeLine } from "react-icons/ri";
import { TiDelete } from "react-icons/ti";

interface Cliente {
  _id: string;
  name: string;
  email: string;
  cpf_cnpj: string;
  phone: string;
  status: string;
  endereco: {
    logradouro: string;
    numero: string;
    bairro: string;
    descricaoCidade: string;
    estado: string;
    cep: string;
  }[];
}

interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}

export default function UsersList() {
  const { setLoading } = useLoading();
  const { headers } = useAuthHeaders();
 

  const [clientes, setClientes] = useState<Cliente[]>([]);
 

  const [client_id, setClient_id] = useState<string>("");
 const [selectedClients, setSelectedClients] = useState<string[]>([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isModaeditlOpen, setModaleditOpen] = useState(false);

  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }

const fetchClientes = useCallback(async () => {
  setLoading(true);
  const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getCustomersByStore`;

  try {
    const response = await axios.get(url, { headers, withCredentials: true });
    setClientes(response.data);
  } catch (error) {
    if (isResponseError(error)) {
      Swal.fire({
        icon: "error",
        text: error.response?.data?.msg || "Erro desconhecido ao buscar clientes",
      });
    }
  } finally {
    setLoading(false);
  }
}, [headers, setLoading]);

useEffect(() => {
  if (headers) fetchClientes();
}, [headers, fetchClientes]);

  const openModal = () => setModalOpen(false);
  const closeModal = () => {
    fetchClientes();
    setModalOpen(false);
  };
  const openModaledit = (client_id: string) => {
    setModaleditOpen(true);
    setClient_id(client_id);
  };
  const closeModaledit = () => {
    fetchClientes();
    setModaleditOpen(false);
  };

  const deleteUser = async (userId: string) => {
    setLoading(true);
    /* aletar para confimar se vai querer mesmo apagar */
    const confirmDelete = await Swal.fire({
      title: "Tem certeza?",
      text: "Você não poderá reverter isso!",
      icon: "warning",
      showCancelButton: true,
      customClass: {
        confirmButton: "bg-red-500 text-white",
        cancelButton: "bg-gray-300 text-gray-800",
      },
    });
    if (!confirmDelete.isConfirmed) return;
    
    const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/deleteCustomer/${userId}`;

    try {
      const response = await axios.delete(url, { headers, withCredentials: true });

      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Usuário Deletado",
          text: "O usuário foi deletado com sucesso!",
          customClass: {
            confirmButton: "bg-green-500 text-white",
          },
        
        });
        fetchClientes();
      }

      // Limpar seleção após exclusão
      setSelectedClients((prev) => prev.filter((id) => id !== userId));
    } catch (error) {
     

      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro desconhecido",
          customClass: {
            confirmButton: "bg-red-500 text-white",
          },
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectClient = (id: string) => {
    setSelectedClients((prev) =>
      prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedClients.length === clientes.length) {
      setSelectedClients([]);
    } else {
      setSelectedClients(clientes.map((cli) => cli._id));
    }
  };

  // Verificar se todos os usuários estão selecionados
   const allSelected = clientes.length > 0 && selectedClients.length === clientes.length;

  return (
    <div className="w-full">
      <div className="flex gap-4 m-1 "  >
        <button
          onClick={openModal}
          className="bg-dark text-white px-4 py-2 rounded-md hover:bg-dark/80 transition duration-300"
        >
          Criar Usuário
        </button>
      </div>

      <div className="w-full">
      <h2 className="text-xl font-semibold my-4">Lista de Clientes</h2>
      <div className="overflow-hidden">
        <div className="overflow-y-auto" style={{ maxHeight: "550px" }}>
          <table className="min-w-full table-auto border-collapse rounded-lg shadow-md bg-white dark:text-gray-900">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="px-4 py-2 border-b">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4"
                  />
                </th>
                <th className="px-4 py-2 border">Nome</th>
                <th className="px-4 py-2 border">CPF/CNPJ</th>
                <th className="px-4 py-2 border">Tipo</th>
                <th className="px-4 py-2 border">Telefone</th>
                <th className="px-4 py-2 border">Email</th>
                <th className="px-4 py-2 border">Status</th>
                
                <th className="px-4 py-2 border">Deletar</th>
                <th className="px-4 py-2 border">Editar</th>
              </tr>
            </thead>
            <tbody>
              {clientes.length > 0 ? (
                clientes.map((cli) => (
                  <tr key={cli._id} className="hover:bg-gray-100">
                    <td className="px-4 py-2 border-b">
                      <input
                        type="checkbox"
                        checked={selectedClients.includes(cli._id)}
                        onChange={() => toggleSelectClient(cli._id)}
                        className="h-4 w-4"
                      />
                    </td>
                    <td className="px-4 py-2 border">{cli.name}</td>
                    <td className="px-4 py-2 border">{cli.cpf_cnpj}</td>
                    <td className="px-4 py-2 border">
                      {cli.cpf_cnpj.length <= 11 ? (
                        <span className="flex items-center">
                          <RiVerifiedBadgeLine className="text-green-500 mr-1" />
                          Pessoa Física
                        </span>
                      ) : (
                        <span className="flex items-center">
                          <RiVerifiedBadgeLine className="text-blue-500 mr-1" />
                          Pessoa Jurídica
                        </span>
                      )}
                    </td>                    
                    <td className="px-4 py-2 border">{cli.phone}</td>
                    <td className="px-4 py-2 border">{cli.email}</td>
                    <td className="px-4 py-2 border">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          cli.status === "aprovado"
                            ? "bg-green text-white"
                            : "bg-red text-yellow"
                        }`}
                      >
                        {cli.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 border">
                      <button
                        onClick={() => deleteUser(cli._id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <TiDelete size={20} />
                      </button>
                    </td>
                    <td className="px-4 py-2 border">
                      <button
                        onClick={() => openModaledit(cli._id)}
                        className="text-blue-500 hover:text-blue-700"
                      >
                        <FaUserEdit size={20} />
                      </button> 
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center px-4 py-2 border">
                    Nenhum cliente encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>

      <ModalCreatUsers isOpen={isModalOpen} onClose={closeModal} />
      <ModalEditCliente
        isOpen={isModaeditlOpen}
        onClose={closeModaledit}
        customerId={client_id}
      /> 
    </div>
  );
}