"use client";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import React from "react";
import ModalCreatUsers from "../Modals/ModalCreatUsers";
import ModalEditUsers from "../Modals/ModalEditUsers";
import { MdDelete } from "react-icons/md";
import { FaUserEdit } from "react-icons/fa";
import { RiVerifiedBadgeLine } from "react-icons/ri";
import { TiDelete } from "react-icons/ti";

interface User {
  _id: string;
  name: string;
  email: string;
  cargo: string;
  permissions: {
    user: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    product: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    order: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    delivery: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    route: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
  };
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
 

  const [users, setUsers] = useState<User[]>([]);
  const [user_id, setUser_id] = useState<string>("");
  const [selectedUser, setSelectedUser] = useState<string[]>([]); // Modificado para armazenar os IDs dos usuários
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

const fetchUsers = useCallback(async () => {
  setLoading(true);
  const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/get_user_store`;

  try {
    const response = await axios.get(url, { headers, withCredentials: true });
    setUsers(response.data);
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
}, [headers, setLoading]);

useEffect(() => {
  if (headers) fetchUsers();
}, [headers, fetchUsers]);

  const openModal = () => setModalOpen(true);
  const closeModal = () => {
    fetchUsers();
    setModalOpen(false);
  };
  const openModaledit = (user_id: string) => {
    setModaleditOpen(true);
    setUser_id(user_id);
  };
  const closeModaledit = () => {
    fetchUsers();
    setModaleditOpen(false);
  };

  const deleteUser = async (userId: string) => {
    setLoading(true);
    const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/delete_user/${userId}`;

    try {
      const response = await axios.delete(url, { headers, withCredentials: true });

      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Usuário Deletado",
          text: "O usuário foi deletado com sucesso!",
        });
        fetchUsers();
      }

      setUsers(users.filter((user) => user._id !== userId));
    } catch (error) {
      console.error("Erro ao deletar o usuário:", error);

      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro desconhecido",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Função para alternar a seleção de um usuário
  const toggleSelectUser = (id: string) => {
    setSelectedUser((prev) =>
      prev.includes(id) ? prev.filter((userId) => userId !== id) : [...prev, id]
    );
  };

  // Função para selecionar/desselecionar todos os usuários
  const toggleSelectAll = () => {
    if (selectedUser.length === users.length) {
      setSelectedUser([]); // Desseleciona todos
    } else {
      setSelectedUser(users.map((user) => user._id)); // Seleciona todos
    }
  };

  // Verificar se todos os usuários estão selecionados
  const allSelected = users.length > 0 && selectedUser.length === users.length;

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

      <div className="overflow-hidden">
        <div className="overflow-y-auto" style={{ maxHeight: "550px" }}>
          <table className="min-w-full table-auto border-collapse rounded-lg shadow-md bg-white dark:text-gray-900">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="px-4 py-2 border-b text-left">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4"
                  />
                </th>

                <th className="px-4 py-2 border">Nome</th>
                <th className="px-4 py-2 border">Cargo</th>

                <th className="px-4 py-2 border">Email</th>
                <th className="px-4 py-2 border">Deletar</th>
                <th className="px-4 py-2 border">Editar</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((user) => (
                  <tr
                    key={user._id}
                    className="hover:bg-gray-100 hover:text-gray-900 dark:text-gray-900"
                  >
                    <td className="px-4 py-2 border-b">
                      <input
                        type="checkbox"
                        checked={selectedUser.includes(user._id)}
                        onChange={() => toggleSelectUser(user._id)}
                        className="h-4 w-4"
                      />
                    </td>

                    <td className="px-4 py-2 border dark:text-gray-900" >{user.name}</td>
                    <td className="px-4 py-2 border dark:text-gray-900" >{user.cargo}</td>

                    <td className="px-4 py-2 border">{user.email}</td>
               

                    <td className="px-4 py-2 border cursor-pointer">
                      <MdDelete onClick={() => deleteUser(user._id)} />
                    </td>
                    <td className="px-4 py-2 border cursor-pointer">
                      <FaUserEdit onClick={() => openModaledit(user._id)} />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center px-4 py-2 border">
                    Nenhum usuário encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ModalCreatUsers isOpen={isModalOpen} onClose={closeModal} />
      <ModalEditUsers
        isOpen={isModaeditlOpen}
        onClose={closeModaledit}
        user_id={user_id}
      />
    </div>
  );
}