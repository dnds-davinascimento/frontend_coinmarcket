"use client";
import { useState } from "react";
import axios from "axios";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import Swal from "sweetalert2";
import { uploadFile, validateFile } from '@/services/s3Service';
import Image from "next/image";
import { IoTrashBinOutline } from "react-icons/io5";
import { IoIosAttach } from "react-icons/io";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  lojas: Array<{ _id: string; nome: string }>;
  onCategoriaCriada: () => void;
}

interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}

interface Categoria {
  nome: string;
  categoria_da_loja?: string;
  categoriaDestaque?: boolean;
  img_url?: {
    key: string;
    url: string;
  };
  parient?: string;
  subcategorias?: Array<{
    id: string;
    nome: string;
    remove?: boolean;
  }>;
}

const ModalCreateCategoria: React.FC<ModalProps> = ({ 
  isOpen, 
  onClose, 
  onCategoriaCriada 
}) => {
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();

  const [nomeCategoria, setNomeCategoria] = useState<string>("");
  const [categoriaDestaque, setCategoriaDestaque] = useState<boolean>(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string>("");

  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "nome") {
      setNomeCategoria(value);
    } else if (name === "categoriaDestaque") {
      setCategoriaDestaque((e.target as HTMLInputElement).checked);
    }
  };

  const criarCategoria = async () => {
    if (!file) {
      Swal.fire({
        icon: "error",
        text: "Por favor, selecione uma imagem para a categoria",
      });
      return;
    }

    setLoading(true);
    
    try {
      // Primeiro faz o upload da imagem
      const uploadedImage = await uploadFile(file, "categorias");
      if (!uploadedImage.url) {
        throw new Error("Falha ao fazer upload da imagem");
      }

      const img_url = {
        key : uploadedImage.key,
        url : uploadedImage.url,
      };

      const payload: Categoria = {
        nome: nomeCategoria,
        categoriaDestaque: categoriaDestaque,
         img_url,
      };

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/categorias`,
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
        resetForm();
        onClose();
      }
    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao criar categoria",
        });
      } else {
        Swal.fire({
          icon: "error",
          text: "Ocorreu um erro ao processar a requisição",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChangeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || !selectedFile.type.startsWith('image/')) return;

    // Remove a URL anterior se existir
    if (fileUrl) URL.revokeObjectURL(fileUrl);

    // Define o novo arquivo e cria a URL para preview
    setFile(selectedFile);
    setFileUrl(URL.createObjectURL(selectedFile));
  };

  const handleRemoveFile = () => {
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFile(null);
    setFileUrl("");
  };

  const resetForm = () => {
    setNomeCategoria("");
    setCategoriaDestaque(false);
    
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    setFile(null);
    setFileUrl("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">Criar Nova Categoria</h2>
        
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            {fileUrl ? (
              <div className="relative group">
                <div className="rounded-lg overflow-hidden w-28 h-28 relative">
                  <Image
                    className="object-cover"
                    src={fileUrl}
                    alt="Preview da imagem"
                    fill
                  />
                </div>
                <button
                  onClick={handleRemoveFile}
                  className="absolute top-1 right-1 bg-red text-black rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <IoTrashBinOutline className="text-lg" color="#000" />
                </button>
                <span className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-1 rounded">
                  {file?.name.substring(0, 10)}...
                </span>
              </div>
            ) : (
              <label className="cursor-pointer flex items-center justify-center w-28 h-28 border-2 border-dashed rounded-lg hover:bg-gray-50">
                <div className="text-center">
                  <IoIosAttach className="mx-auto text-2xl" />
                  <span className="text-xs mt-1">Adicionar Imagem</span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleChangeFile}
                  className="hidden"
                  id="file-upload"
                />
              </label>
            )}
          </div>

          <div className="flex flex-col mb-4">
            <label htmlFor="nome" className="mb-2 font-semibold">Nome da Categoria</label>
            <input
              type="text"
              id="nome"
              name="nome"
              value={nomeCategoria}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center mb-4">
            <input
              type="checkbox"
              id="categoriaDestaque"
              name="categoriaDestaque"
              checked={categoriaDestaque}
              onChange={handleChange}
              className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="categoriaDestaque" className="ml-2 font-semibold">Categoria em Destaque</label>
          </div>
        </div>
        
        <div className="flex gap-4 mt-6">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-red text-gray rounded-lg hover:bg-red"
          >
            Cancelar
          </button>
          <button
            onClick={criarCategoria}
            className="w-full px-4 py-2 bg-green text-white rounded-lg hover:bg-green"
            disabled={!nomeCategoria.trim() || !file}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalCreateCategoria;