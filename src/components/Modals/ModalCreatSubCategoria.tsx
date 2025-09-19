"use client";
import { useState } from "react";
import axios from "axios";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import Swal from "sweetalert2";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCategoriaCriada: () => void;
  categoriasselecionadas?: string[];
  categorias?: Array<{ _id: string; nome: string }>;
}

interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}

const ModalCreateSubCategoria: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  onCategoriaCriada ,
  categoriasselecionadas,
  categorias
}) => {
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();

  // Estado inicial da categoria
 


  interface CategoriaPai {
    nome?: string;
    _id?: string;
  }

  const [categoriapai, setCategoriapai] = useState<CategoriaPai>({});
 




  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }







  const definirSubCategoria = async () => {
    if (!categoriapai._id) {
      Swal.fire({
        icon: "error",
        text: "Selecione uma categoria pai",
      });
      return;
    }

    setLoading(true);

    const categoriaPai_Id = categoriapai._id; // ID da categoria pai
    const categoriasSelecionadas = categoriasselecionadas; // IDs das categorias selecionadas

    const payload = {
      nome: categoriapai.nome,
      categoriaPai_Id,
      categoriasSelecionadas,
    };
  
    
    try {
   

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/setSubcategorias`,
        payload,
      
        { headers, withCredentials: true }
      );

      if (response.status === 201) {
        Swal.fire({
          icon: "success",
          title: "Categoria criada com sucesso!",
          showConfirmButton: false,
          timer: 1500,
        });
        onCategoriaCriada();
        // Resetar formulário
        setCategoriapai({});
        
        onClose();
      }
    } catch (error) {
      console.log("error", error)
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao criar categoria",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">Criar Nova Categoria</h2>
        

        {/* select de categorias */}
        <div className="flex gap-4 mt-6">
          <label className="block text-sm font-medium mb-1">Selecionar Categoria Pai</label>
          <select
            name="categorias"
            value={categoriapai.nome}
            onChange={(e) => setCategoriapai({ ...categoriapai, _id: e.target.value })}
            id="categorias"
            className="w-full px-3 py-2 border rounded-lg"
          >
            <option value="">
              Selecione uma categoria pai
            </option>
            {categorias?.map((cat) => (
              <option key={cat._id} value={cat._id} >
                {cat.nome}
              </option>
            ))}
          </select>
        </div>
        {/* Fim do select de categorias */}
        {/* lista de categorias selecionadas */}
        <div className="flex gap-4 mt-6">
          <label className="block text-sm font-medium mb-1">Categorias Selecionadas</label>
          <ul className="w-full px-3 py-2 border rounded-lg">
            {categoriasselecionadas?.map((cat) => (
              <li key={cat} className="py-1">
                {cat}
              </li>
            ))}
          </ul>
        </div>


        <div className="flex gap-4 mt-6">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-red text-gray rounded-lg hover:bg-red"
          >
            Cancelar
          </button>
          <button
            onClick={definirSubCategoria}
            className="w-full px-4 py-2 bg-green text-white rounded-lg hover:bg-green"
            disabled={!categoriapai._id}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalCreateSubCategoria;