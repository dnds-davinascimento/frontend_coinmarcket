"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import ModalCreatProduct from "../Modals/ModalCreatProduct";
import ModalEditProduct from "../Modals/ModalEditProduct";
import { MdDelete } from "react-icons/md";
import { FaEdit } from "react-icons/fa";

interface Product {
  _id: string;
  nome: string;
  codigo_interno?: string;
  codigo_de_barras?: string;
  marca?: string;
  estoque: number;
  preco_de_custo: number;
  preco_de_venda: number;
  un: string;
  categoria: {
    id: string;
    nome?: string;
  };
}

interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}

export default function ProductsList() {
  const { setLoading } = useLoading();
  
  const { headers } = useAuthHeaders();

  const [products, setProducts] = useState<Product[]>([]);
  
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isModalCategoriaOpen, setModalCategoriaOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);

  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }

  const fetchProducts = async () => {
    setLoading(true);
    const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/products`;

    try {
      const response = await axios.get(url,{ headers,withCredentials: true},);
      setProducts(response.data);
    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao carregar produtos",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (headers) {
      fetchProducts();
    }
  }, []);

  const openModal = () => setModalOpen(true);

  const closeModal = () => {
    fetchProducts();
    setModalOpen(false);
  };

  const openEditModal = (productId: string) => {
    setEditModalOpen(true);
    setSelectedProductId(productId);
  };

  const closeEditModal = () => {
    fetchProducts();
    setEditModalOpen(false);
  };

  const deleteProduct = async (productId: string) => {
    setLoading(true);
    const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/products/${productId}`;

    try {
      const response = await axios.delete(url, { headers, withCredentials: true });

      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Produto Deletado",
          text: "O produto foi deletado com sucesso!",
        });
        fetchProducts();
      }
    } catch (error) {
      

      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao deletar produto",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectProduct = (id: string) => {
    setSelectedProducts((prev) =>
      prev.includes(id) ? prev.filter((productId) => productId !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(products.map((product) => product._id));
    }
  };

  const allSelected = products.length > 0 && selectedProducts.length === products.length;
  const syncEstoque = async () => {
    setLoading(true);

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/sincronizarEstoqueShop9MongoDB`,
        {},

        { headers,withCredentials: true}
      );
      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Sincronização de estoque iniciada, aguarde um e-mail para verificar as mudanças.",
        });
        fetchProducts();
      } else {
        throw new Error();
      }
      /* // eslint-disable-next-line @typescript-eslint/no-unused-vars */
    } catch (error) {
      setLoading(false);

      // Verifica se o erro possui uma resposta com a mensagem específica do backend
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",

          text: error.response?.data?.msg || "Erro desconhecido",
        });
      }
    }finally{
      setLoading(false);
    }
  };
  const syncPrecos = async () => {
    setLoading(true);

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/sincronizarPrecosShop9MongoDB`,
 {},
        { headers,withCredentials: true}
      );
      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Sincronização de preços iniciada, aguarde um e-mail para verificar as mudanças.",
        });
        fetchProducts();
      } else {
        throw new Error();
      }
      /* // eslint-disable-next-line @typescript-eslint/no-unused-vars */
    } catch (error) {
      setLoading(false);

      // Verifica se o erro possui uma resposta com a mensagem específica do backend
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",

          text: error.response?.data?.msg || "Erro desconhecido",
        });
      }
    }finally{
      setLoading(false);
    }
  };
  return (
    <div className="w-full p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Lista de Produtos</h1>
     
        <button
          onClick={openModal}
          className="bg-blue text-white px-4 py-2 rounded-md hover:bg-blue transition duration-300"
        >
          Criar Produto
        </button>
        {/*  butão para sincronizar estoque */}
        <button
          onClick={syncEstoque}
          className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition duration-300"
        >
          Sincronizar Estoque
        </button>
        <button
          onClick={syncPrecos}
          className="bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 transition duration-300"
        >
          Sincronizar Preços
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
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nome
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Código
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoria
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estoque
                </th>
              





                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.length > 0 ? (
                products.map((product) => (
                  <tr key={product._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(product._id)}
                        onChange={() => toggleSelectProduct(product._id)}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {product.nome}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.codigo_interno || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.categoria?.nome || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.estoque} {product.un}
                    </td>
                   
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openEditModal(product._id)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="Editar"
                        >
                          <FaEdit className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => deleteProduct(product._id)}
                          className="text-red-600 hover:text-red-900"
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
                  <td colSpan={8} className="px-6 py-4 text-center text-sm text-gray-500">
                    Nenhum produto encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      <ModalCreatProduct 
        isOpen={isModalOpen} 
        onClose={closeModal} 
        categorias={[]} 
        lojas={[]} 
        fornecedores={[]} 
      />
      <ModalEditProduct
        isOpen={isEditModalOpen}
        onClose={closeEditModal}
        productId={selectedProductId}

      />

    </div>
  );
}