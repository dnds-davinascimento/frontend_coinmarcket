"use client";
import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import Swal from "sweetalert2";
import Image from "next/image";
import { IoTrashBinOutline } from "react-icons/io5";
import { IoIosAttach } from "react-icons/io";
import { deleteFile, uploadFile } from "@/services/s3Service";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  categoriaId?: string;
  lojas: Array<{ _id: string; nome: string }>;
  categoriasPai: Array<{ _id: string; nome: string }>;
  onCategoriaEditada: () => void;
}

interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}

interface Subcategoria {
  id: string;
  nome: string;
  remove?: boolean;
}

interface ImagemCategoria {
  key?: string;
  url?: string;
}

const ModalEditCategoria: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  categoriaId,
  onCategoriaEditada
}) => {
  // Hooks e Contextos
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();

  // Estados
  const [categoriaName, setCategoriaNome] = useState<string>("");
  const [subcategorias, setSubcategorias] = useState<Subcategoria[]>([]);
  
  const [categoriaDestaque, setCategoriaDestaque] = useState<boolean>(false);
  const [file, setFile] = useState<File | null>(null);
  const [imagem, setImagem] = useState<ImagemCategoria>({});

  const [imagemPreview, setImagemPreview] = useState<string>("");
  const [imagemParaDeletar, setImagemParaDeletar] = useState<string | undefined>();

const loadCategoriaData = useCallback(async () => {
  setLoading(true);
  try {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/categorias/${categoriaId}`,
      { headers, withCredentials: true }
    );

    if (response.data) {
      setCategoriaNome(response.data.nome || "");
      setSubcategorias(response.data.subcategorias || []);
      setCategoriaDestaque(response.data.categoriaDestaque || false);
      setImagem({
        key: response.data.img_url?.key,
        url: response.data.img_url?.url,
      });
      setFile(null);
      setImagemPreview("");
    }
  } catch (error) {
    handleError(error, "Erro ao carregar categoria");
  } finally {
    setLoading(false);
  }
}, [categoriaId]); // <-- Coloca aqui tudo que a função depende

// Agora o useEffect pode depender de loadCategoriaData tranquilamente
useEffect(() => {
  if (isOpen && categoriaId) {
    loadCategoriaData();
  } else {
    resetForm();
  }
}, [isOpen, categoriaId, loadCategoriaData]);

  const resetForm = () => {
    setCategoriaNome("");
    setSubcategorias([]);
    setCategoriaDestaque(false);
    setFile(null);
    setImagem({});
    setImagemPreview("");
    setImagemParaDeletar(undefined);
  };

  // Handlers
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCategoriaNome(e.target.value);
  };

  const handleChangeFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || !selectedFile.type.startsWith('image/')) return;
  
    setLoading(true);
    
    try {
      // Remove a URL anterior se existir
      if (imagemPreview) URL.revokeObjectURL(imagemPreview);
  
      // Cria a URL para preview
      const previewUrl = URL.createObjectURL(selectedFile);
      setImagemPreview(previewUrl);
      setFile(selectedFile);
  
      // Faz upload imediatamente para o S3
      const uploadedImage = await uploadFile(selectedFile, "categorias");
      if (!uploadedImage.url) throw new Error("Falha ao fazer upload da imagem");
  
      // Se havia uma imagem anterior, marca para deletar
      if (imagem.key) {
        setImagemParaDeletar(imagem.key);
      }
  
      // Atualiza o estado com a nova imagem
      setImagem({
        key: uploadedImage.key,
        url: uploadedImage.url
      });
  
    } catch (error) {
    
      Swal.fire({
        icon: "error",
        text: "Erro ao fazer upload da imagem",
      });
      // Reverte as alterações em caso de erro
      setImagemPreview("");
      setFile(null);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRemoveFile = async () => {
    if (!imagem.key) {
      // Se não tem imagem salva, apenas limpa o preview
      if (imagemPreview) URL.revokeObjectURL(imagemPreview);
      setImagemPreview("");
      setFile(null);
      return;
    }
  
    setLoading(true);
    
    try {
      // Deleta a imagem do bucket
      await deleteFile(imagem.key);
      
      // Limpa os estados
      if (imagemPreview) URL.revokeObjectURL(imagemPreview);
      setImagemPreview("");
      setFile(null);
      setImagem({});
     
      
    } catch (error) {
     
      Swal.fire({
        icon: "error",
        text: "Erro ao remover imagem",
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Modifique a função atualizarCategoria para não processar a imagem novamente
  const atualizarCategoria = async () => {
    if (!validarFormulario()) return;
    if (!categoriaId) return;
  
    setLoading(true);
  
    try {
      // Cria payload (a imagem já foi processada)
      const payload = {
        nome: categoriaName,
        subcategorias: subcategorias,
        categoriaDestaque,
        img_url:imagem, // Envia a imagem ou null se foi removida
      
      };
  
      // Envia para API
      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/categorias/${categoriaId}`,
        payload,
        { headers, withCredentials: true }
      );
  
      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Categoria atualizada com sucesso!",
          showConfirmButton: false,
          timer: 1500,
        });
        
        // Limpa os estados de deleção após sucesso
        setImagemParaDeletar(undefined);
        onCategoriaEditada();
        onClose();
      }
    } catch (error) {
      handleError(error, "Erro ao atualizar categoria");
      
      // Se houve erro, tenta reverter a deleção da imagem (se aplicável)
      if (imagemParaDeletar && !imagem.key) {
        try {
          // Aqui você precisaria de uma função para restaurar a imagem se possível
         
        } catch (restoreError) {
         
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSubcategoria = (subcategoriaId: string) => () => {
    setSubcategorias(prev => 
      prev.map(sub => 
        sub.id === subcategoriaId ? { ...sub, remove: true } : sub
      )
    );
  };

 
  // Funções auxiliares
  const validarFormulario = (): boolean => {
    if (!categoriaName.trim()) {
      Swal.fire({
        icon: "error",
        text: "Por favor, preencha o nome da categoria",
      });
      return false;
    }
    return true;
  };



const handleError = useCallback((error: unknown, mensagemPadrao: string) => {
  if (isResponseError(error)) {
    Swal.fire({
      icon: "error",
      text: error.response?.data?.msg || mensagemPadrao,
    });
  } else {
    Swal.fire({
      icon: "error",
      text: mensagemPadrao,
    });
  }
}, []);
  

  const isResponseError = (error: unknown): error is ResponseError => {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
        <h2 className="text-xl font-bold mb-4">Editar Categoria</h2>

        <div className="space-y-4">
          {/* Seção de Imagem */}
          <div className="flex flex-wrap gap-4">
            {imagemPreview || imagem.url ? (
              <div className="relative group">
                <div className="rounded-lg overflow-hidden w-28 h-28 relative">
                  <Image
                    className="object-cover"
                    src={imagemPreview || imagem.url || ""}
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

          {/* Campo Nome */}
          <div>
            <label className="block text-sm font-medium mb-1">Nome*</label>
            <input
              type="text"
              name="nome"
              value={categoriaName}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>

          {/* Checkbox Destaque */}
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={categoriaDestaque}
              onChange={(e) => setCategoriaDestaque(e.target.checked)}
              className="h-4 w-4 rounded"
            />
            <label className="ml-2 text-sm font-medium">Categoria em Destaque</label>
          </div>

          {/* Lista de Subcategorias */}
          <div>
            <label className="block text-sm font-medium mb-1">Subcategorias</label>
            {subcategorias.length > 0 ? (
              <ul className="border rounded-lg divide-y">
                {subcategorias.map((subcategoria) => (
                  <li 
                    key={subcategoria.id} 
                    className={`p-2 flex justify-between items-center ${subcategoria.remove ? 'bg-red-50 line-through' : ''}`}
                  >
                    <span>{subcategoria.nome}</span>
                    <button
                      onClick={handleRemoveSubcategoria(subcategoria.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remover
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">Nenhuma subcategoria adicionada.</p>
            )}
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="flex gap-4 mt-6">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
          >
            Cancelar
          </button>
          <button
            onClick={atualizarCategoria}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            disabled={!categoriaName.trim()}
          >
            Atualizar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalEditCategoria;