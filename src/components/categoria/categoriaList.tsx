"use client";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import ModalCreateCategoria from "../Modals/ModalCreatCategoria";
import ModalEditCategoria from "../Modals/ModalEditCategoria";
import ModalCreateSubCategoria from "../Modals/ModalCreatSubCategoria";
import { MdDelete } from "react-icons/md";
import { FaEdit } from "react-icons/fa";
import { ResponseError } from "@/types/responseError";

interface Categoria {
  _id: string;
  nome: string;
  categoria_da_loja?: {
    _id: string;
    nome: string;
  };
  parient?: {
    _id: string;
    nome: string;
  };
  subcategorias?: Array<{
    id: string;
    nome: string;
  }>;
  createdAt: string;
}



export default function CategoriasList() {
  const { setLoading } = useLoading();
  const { headers } = useAuthHeaders();


  const [categorias, setCategorias] = useState<Categoria[]>([]);
  
  const [selectedCategoriaId, setSelectedCategoriaId] = useState<string>("");
  const [selectedCategorias, setSelectedCategorias] = useState<string[]>([]);

  const [isModalOpen, setModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isSubCategoriaModalOpen, setSubCategoriaModalOpen] = useState(false);

  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }


const fetchCategorias = useCallback(async () => {
  setLoading(true);
  const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/categorias`;

  try {
    const response = await axios.get(url, { headers, withCredentials: true });
    setCategorias(response.data);
  } catch (error) {
    if (isResponseError(error)) {
      Swal.fire({
        icon: "error",
        text: error.response?.data?.msg || "Erro ao carregar categorias",
      });
    }
  } finally {
    setLoading(false);
  }
}, [headers, setLoading, setCategorias]); // coloque todas as setters e variáveis usadas dentro do callback

useEffect(() => {
  if (headers) {
    fetchCategorias();
  }
}, [headers, fetchCategorias]);


  const openModal = () => setModalOpen(true);
  const closeModal = () => {
    fetchCategorias();
    setModalOpen(false);
  };

  const openSubCategoriaModal = () => setSubCategoriaModalOpen(true);
  const closeSubCategoriaModal = () => {
    fetchCategorias();
    setSubCategoriaModalOpen(false);
  }

  const openEditModal = (categoriaId: string) => {
    setEditModalOpen(true);
    setSelectedCategoriaId(categoriaId);
  };

  const closeEditModal = () => {
    fetchCategorias();
    setEditModalOpen(false);
  };

  const deleteCategoria = async (categoriaId: string) => {
    setLoading(true);
    const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/categorias/${categoriaId}`;

    try {
      const response = await axios.delete(url, { headers, withCredentials: true });

      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Categoria Deletada",
          text: "A categoria foi deletada com sucesso!",
          showConfirmButton: false,
          timer: 1500,
        });
        fetchCategorias();
      }
    } catch (error) {
      console.error("Erro ao deletar a categoria:", error);

      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao deletar categoria",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectCategoria = (id: string) => {
    setSelectedCategorias((prev) =>
      prev.includes(id) ? prev.filter((categoriaId) => categoriaId !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedCategorias.length === categorias.length) {
      setSelectedCategorias([]);
    } else {
      setSelectedCategorias(categorias.map((categoria) => categoria._id));
    }
  };

  const allSelected = categorias.length > 0 && selectedCategorias.length === categorias.length;

  return (
    <div className="w-full p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Lista de Categorias</h1>
        {
          selectedCategorias.length > 0 && (
            <button
              onClick={openSubCategoriaModal}
              className="bg-blue text-white px-4 py-2 rounded-md hover:bg-blue transition duration-300"
            >
              Criar Subcategoria
            </button>
          )
        }
        <button
          onClick={openModal}
          className="bg-blue text-white px-4 py-2 rounded-md hover:bg-blue transition duration-300"
        >
          Criar Categoria
        </button>
      </div>

      <div className="overflow-hidden bg-white rounded-lg shadow">
        <div className="overflow-y-auto" style={{ maxHeight: "calc(100vh - 200px)" }}>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-gray-300 text-blue focus:ring-blue-500"
                  />
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nome
                </th>
                
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoria Pai
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subcategorias
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Data Criação
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {categorias.length > 0 ? (
                categorias.map((categoria) => (
                  <tr key={categoria._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedCategorias.includes(categoria._id)}
                        onChange={() => toggleSelectCategoria(categoria._id)}
                        className="h-4 w-4 rounded border-gray-300 text-blue focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {categoria.nome}
                    </td>
                    
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {categoria.parient?.nome || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {categoria.subcategorias?.length || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(categoria.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openEditModal(categoria._id)}
                          className="text-indigo hover:text-indigo-900"
                          title="Editar"
                        >
                          <FaEdit className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => deleteCategoria(categoria._id)}
                          className="text-red hover:text-red-900"
                          title="Excluir"
                        >
                          <MdDelete className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-4 text-center text-sm text-gray-500">
                    Nenhuma categoria encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ModalCreateCategoria 
        isOpen={isModalOpen} 
        onClose={closeModal} 
        lojas={[]} 
        
        onCategoriaCriada={fetchCategorias}
      />
      
      <ModalEditCategoria
        isOpen={isEditModalOpen}
        onClose={closeEditModal}
        categoriaId={selectedCategoriaId}
        lojas={[]}
        categoriasPai={categorias} // Pass the list of categories as parent categories
        onCategoriaEditada={fetchCategorias} // Refresh categories after editing
      />
      <ModalCreateSubCategoria
        isOpen={isSubCategoriaModalOpen}
        onClose={closeSubCategoriaModal}
        categorias={categorias}
        categoriasselecionadas={selectedCategorias} // Pass the selected categories
        onCategoriaCriada={fetchCategorias} // Refresh categories after creation
        
      />
    </div>
  );
}