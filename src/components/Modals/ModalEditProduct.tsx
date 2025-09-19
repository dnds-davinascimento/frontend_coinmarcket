"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import Swal from "sweetalert2";
import Image from "next/image";
import { IoTrashBinOutline } from "react-icons/io5";
import { IoIosAttach } from "react-icons/io";
import { deleteFile, uploadFile, validateFile } from "@/services/s3Service";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId?: string;
  categorias?: Array<{ _id: string; nome: string }>;
  lojas?: Array<{ _id: string; nome: string }>;
  fornecedores?: Array<{ _id: string; nome: string }>;
}

interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}
interface TabelaPreco {
  _id: string
  nome: string
  valor: string
  mostrar: boolean
  precopj: boolean
  precopf: boolean
  promocional: boolean
}

interface Produto {
  _id?: string;
  nome: string;
  slug?: string;
  urlCanonical?: string;
  categoria: { id: string; nome?: string };
  codigo_interno?: string;
  codigo_da_nota?: string;
  enderecamento?: string;
  codigo_de_barras?: string;
  codigo_do_fornecedor?: string;
  marca?: string;
  estoque_minimo?: number;
  estoque_maximo?: number;
  estoque?: number;
  un: string;
  preco_de_custo: number;
  preco_de_venda: number;
  ncm?: string;
  cest?: string;
  cst?: string;
  cfop?: string;
  origem_da_mercadoria?: string;
  peso_bruto_em_kg?: number;
  peso_liquido_em_kg?: number;
  icms?: number;
  ipi?: number;
  frete?: number;
  produto_da_loja?: string;
  produto_do_fornecedor?: string;
  produto_verify?: boolean;
  produto_marcket?: boolean;
  produto_de_dist?: boolean;
  produto_shared?: boolean;
  tabelas_precos?: TabelaPreco[];
  produto_servico?: boolean;
  mostrar_no_super_market?: boolean;
  imgs?: Array<{
    url: string;
    key?: string; // Adicione isso para poder deletar depois
  }>;
  videos?: Array<{
    url: string;
    key?: string; // Adicione isso para poder deletar depois
  }>;
}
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

const ModalEditProduct: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  productId,

  lojas = [],
  fornecedores = []
}) => {
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();

  // Estado inicial do produto
  const [produto, setProduto] = useState<Produto>({
    nome: "",
    slug: "",
    urlCanonical: "",
    categoria: { id: "", nome: "" },
    codigo_interno: "",
    codigo_da_nota: "",
    enderecamento: "",
    codigo_de_barras: "",
    codigo_do_fornecedor: "",
    marca: "",
    estoque_minimo: 0,
    estoque_maximo: 0,
    estoque: 0,
    un: "un",
    preco_de_custo: 0,
    preco_de_venda: 0,
    ncm: "",
    cest: "",
    cst: "",
    tabelas_precos: [],
    imgs: [],
    videos: [],
    cfop: "",
    origem_da_mercadoria: "0",
    peso_bruto_em_kg: 0,
    peso_liquido_em_kg: 0,
    icms: 0,
    ipi: 0,
    frete: 0,
    produto_da_loja: "",
    produto_do_fornecedor: "",
    produto_verify: false,
    produto_marcket: false,
    produto_de_dist: false,
    produto_shared: false,
    produto_servico: false,
    mostrar_no_super_market: false,
  });

  const [files, setFiles] = useState<File[]>([]);
  const [videosFiles, setVideosFiles] = useState<File[]>([]);
  
  const [videosUrls, setVideosUrls] = useState<string[]>([]);
  const [videosKey, setVideosKey] = useState<string[]>([]);
  const [fileUrls, setFileUrls] = useState<string[]>([]);
  const [filesKey, setFilesKey] = useState<string[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [videosToDelete, setVideosToDelete] = useState<string[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }

  // Carrega os dados do produto quando o modal é aberto ou o productId muda
  useEffect(() => {
    if (isOpen && productId) {
      loadProductData();
    }
  }, [isOpen, productId]);

  const loadProductData = async () => {
    setLoading(true);
    try {
      const response = await axios.get<Produto>(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/products/${productId}`,
        { headers, withCredentials: true }
      );

      if (response.data) {
        // Preenche o estado do produto com os dados recebidos

        setProduto({
          nome: response.data.nome,
          categoria: response.data.categoria,
          ncm: response.data.ncm,
          cest: response.data.cest,
          cst: response.data.cst,
          cfop: response.data.cfop,
          produto_verify: response.data.produto_verify,
          produto_marcket: response.data.produto_marcket,
          produto_de_dist: response.data.produto_de_dist,
          produto_shared: response.data.produto_shared,
          produto_servico: response.data.produto_servico,
          mostrar_no_super_market: response.data.mostrar_no_super_market,
          produto_da_loja: response.data.produto_da_loja,
          produto_do_fornecedor: response.data.produto_do_fornecedor,
          codigo_interno: response.data.codigo_interno,
          codigo_da_nota: response.data.codigo_da_nota,
          enderecamento: response.data.enderecamento,
          codigo_de_barras: response.data.codigo_de_barras,
          codigo_do_fornecedor: response.data.codigo_do_fornecedor,
          marca: response.data.marca,
          un: response.data.un || "un",
          tabelas_precos: response.data.tabelas_precos || [],

          estoque_minimo: response.data.estoque_minimo || 0,
          estoque_maximo: response.data.estoque_maximo || 0,
          estoque: response.data.estoque || 0,
          preco_de_custo: response.data.preco_de_custo || 0,
          preco_de_venda: response.data.preco_de_venda || 0,
          icms: response.data.icms || 0,
          ipi: response.data.ipi || 0,
          frete: response.data.frete || 0,
          peso_bruto_em_kg: response.data.peso_bruto_em_kg || 0,
          peso_liquido_em_kg: response.data.peso_liquido_em_kg || 0,
          origem_da_mercadoria: response.data.origem_da_mercadoria || "0",
          imgs: response.data.imgs || [],
          videos: response.data.videos || [],
        });
        if (response.data.imgs) {
          setFileUrls(response.data.imgs.map(img => img.url));
          setFilesKey(response.data.imgs.map(img => img.key || ""));
        }
        if (response.data.videos) {
          setVideosUrls(response.data.videos.map(video => video.url));
          setVideosKey(response.data.videos.map(video => video.key || ""));
        }
      }
    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao carregar produto",
        });
      }
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (isOpen && headers) {
      fetchCategorias();
    }
  }
    , [isOpen]);
  const fetchCategorias = async () => {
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
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setProduto(prev => ({ ...prev, [name]: checked }));
    } else if (name.startsWith("categoria.")) {
      const field = name.split(".")[1];
      if (field === "id") {
        const categoriaSelecionada = categorias.find(cat => cat._id === value);
        setProduto(prev => ({
          ...prev,
          categoria: {
            id: value,
            nome: categoriaSelecionada?.nome || ""
          }
        }));
      }
    } else {
      setProduto(prev => ({ ...prev, [name]: type === "number" ? parseFloat(value) || 0 : value }));
    }
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProduto(prev => ({ ...prev, [name]: value || 0 }));
  };

  const updateProduct = async () => {
    if (!productId) return;

    setLoading(true);

    try {
      // 1. Faz upload das novas imagens
      const newImages = await uploadNewImages();
      const newVideos = await uploadNewVideos();


      // 2. Deleta imagens marcadas para exclusão
      if (imagesToDelete.length > 0) {
        for (const key of imagesToDelete) {
          ;
          await deleteFile(key);
          /* remover do array produto.imgs */
          const indexToRemove = produto.imgs?.findIndex(img => img.key === key);
          if (indexToRemove !== undefined && indexToRemove !== -1) {
            produto.imgs?.splice(indexToRemove, 1);
          }

        }
      }
      if (videosToDelete.length > 0) {
        for (const key of videosToDelete) {
          ;
          await deleteFile(key);
          /* remover do array produto.videos */
          const indexToRemove = produto.videos?.findIndex(video => video.key === key);
          if (indexToRemove !== undefined && indexToRemove !== -1) {
            produto.videos?.splice(indexToRemove, 1);
          }

        }
      }

      // 3. Adiciona as novas imagens ao produto
      if (newImages.length > 0) {
        produto.imgs = [...(produto.imgs || []), ...newImages];
      }
      if (newVideos.length > 0) {
        produto.videos = [...(produto.videos || []), ...newVideos];
      }




      // 4. Atualiza o produto
      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/products/${productId}`,
        {
          produto,

        },
        { headers, withCredentials: true }
      );

      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Produto atualizado com sucesso!",
          showConfirmButton: false,
          timer: 1500,
        });

        setProduto({
          nome: "",
          categoria: { id: undefined, nome: undefined },
          codigo_interno: "",
          codigo_da_nota: "",
          enderecamento: "",
          codigo_de_barras: "",
          codigo_do_fornecedor: "",
          marca: "",
          estoque_minimo: 0,
          estoque_maximo: 0,
          estoque: 0,
          un: "un",
          preco_de_custo: 0,
          preco_de_venda: 0,
          ncm: "",
          cest: "",
          cst: "",
          cfop: "",
          origem_da_mercadoria: "0",
          peso_bruto_em_kg: 0,
          peso_liquido_em_kg: 0,
          icms: 0,
          ipi: 0,
          frete: 0,
          produto_da_loja: "",
          produto_do_fornecedor: "",
          produto_verify: false,
          produto_marcket: false,
          produto_de_dist: false,
          produto_shared: false,
          produto_servico: false,
          mostrar_no_super_market: false,
        });
        setFiles([]);
        setFileUrls([]);
        setFilesKey([]);
        setImagesToDelete([]);
        setVideosFiles([]);
        setVideosUrls([]);  
        setVideosKey([]);
        setVideosToDelete([]);

        onClose();
      }
    } catch (error) {
      // ... tratamento de erro existente
    } finally {
      setLoading(false);
    }
  };
  // Adiciona novas imagens
  const handleAddImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    const newFiles = Array.from(selectedFiles).filter(file =>
      file.type.startsWith('image/')
    );

    setFiles(prev => [...prev, ...newFiles]);
    setFileUrls(prev => [
      ...prev,
      ...newFiles.map(file => URL.createObjectURL(file))
    ]);
  };
  /* função para adicionar videos */
  const handleAddVideos = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    const newVideos = Array.from(selectedFiles).filter(file =>
      file.type.startsWith('video/')
    );

    setVideosFiles(prev => [...prev, ...newVideos]);
    setVideosUrls(prev => [
      ...prev,
      ...newVideos.map(file => URL.createObjectURL(file))
    ]);
  };

  // Remove imagem (tanto as novas quanto as existentes)
  const handleRemoveImage = (index: number) => {
    // Se a imagem for nova, remove do estado de files
    if (index >= fileUrls.length) {
      setFiles(prev => prev.filter((_, i) => i !== index - fileUrls.length));
    }
    // Se a imagem for existente, adiciona a chave dela na lista de imagens para deletar
    else {
      const keyToDelete = filesKey[index];
      if (keyToDelete) {
        setImagesToDelete(prev => [...prev, keyToDelete]);
      }
    }




    // Remove das listas
    setFileUrls(prev => prev.filter((_, i) => i !== index));
    setFiles(prev => prev.filter((_, i) => i !== index - (fileUrls.length - files.length)));
  };
  // Remove vídeo (tanto os novos quanto os existentes)
  const handleRemoveVideo = (index: number) => {
    // Se o vídeo for novo, remove do estado de videosFiles
    if (index >= videosUrls.length) {
      setVideosFiles(prev => prev.filter((_, i) => i !== index - videosUrls.length));
    }
    // Se o vídeo for existente, adiciona a chave dele na lista de vídeos para deletar
    else {
      const keyToDelete = videosKey[index];
      if (keyToDelete) {
        setVideosToDelete(prev => [...prev, keyToDelete]);
      }
    }

    // Remove das listas
    setVideosUrls(prev => prev.filter((_, i) => i !== index));
    setVideosFiles(prev => prev.filter((_, i) => i !== index - (videosUrls.length - videosFiles.length)));
  };
  // Função para fazer upload das novas imagens
  const uploadNewImages = async () => {
    const uploadedImages = [];

    for (const file of files) {
      try {
        validateFile(file, {
          allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
          maxSize: 5 * 1024 * 1024 // 5MB
        });

        const { url, key } = await uploadFile(file, 'products');
        uploadedImages.push({ url, key });
      } catch (error) {
        console.error(`Erro no upload de ${file.name}:`, error);
      }
    }

    return uploadedImages;
  };
  // Função para fazer upload dos novos vídeos
  const uploadNewVideos = async () => {
    const uploadedVideos = [];

    for (const file of videosFiles) {
      try {
        validateFile(file, {
          allowedTypes: ['video/mp4', 'video/webm'],
          maxSize: 50 * 1024 * 1024 // 50MB
        });

        const { url, key } = await uploadFile(file, 'videos');
        uploadedVideos.push({ url, key });
      } catch (error) {
        console.error(`Erro no upload de ${file.name}:`, error);
      }
    }

    return uploadedVideos;
  };



  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-6xl w-full overflow-y-auto max-h-[90vh]">
        <h2 className="text-xl font-bold mb-4">
          {productId ? "Editar Produto" : "Criar Novo Produto"}
        </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* Informações Básicas */}
  <div className="rounded-2xl p-[1px] bg-gradient-to-r from-sky-400 via-indigo-500 to-pink-500">
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-lg">
      <h3 className="font-semibold text-lg mb-4">Informações Básicas</h3>

      {/* Imagens do Produto */}
      <div className="space-y-3 mb-4">
        <h4 className="font-medium text-sm">Imagens do Produto</h4>
        <div className="flex flex-wrap gap-3 items-start">
          {fileUrls.map((url, index) => (
            <div key={index} className="relative group w-28 h-28 rounded-lg overflow-hidden border border-gray-100 shadow-sm">
              <div className="w-full h-full relative">
                <Image src={url} alt={`Imagem ${index + 1}`} fill className="object-cover" />
              </div>

              <button
                onClick={() => handleRemoveImage(index)}
                className="absolute top-2 right-2 bg-white/90 dark:bg-slate-800 p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                title="Remover imagem"
              >
                <IoTrashBinOutline className="text-base text-red-600" />
              </button>

              <div className="absolute left-2 bottom-2 bg-black/30 text-white text-xs px-2 py-0.5 rounded">
                {index + 1}
              </div>
            </div>
          ))}

          <label
            htmlFor="image-upload"
            className="flex items-center justify-center w-28 h-28 rounded-lg border-2 border-dashed border-gray-200 hover:bg-gray-50 cursor-pointer"
          >
            <div className="text-center">
              <IoIosAttach className="mx-auto text-2xl text-gray-500" />
              <span className="text-xs mt-1 block text-gray-600">Adicionar</span>
            </div>
            <input
              id="image-upload"
              type="file"
              accept="image/*"
              onChange={handleAddImages}
              className="hidden"
              multiple
            />
          </label>
        </div>
      </div>
      {/* Vídeos do Produto */}
      <div className="space-y-3 mb-4">
        <h4 className="font-medium text-sm">Vídeos do Produto</h4>
        <div className="flex flex-wrap gap-3 items-start">
          {videosUrls.map((url, index) => (
            <div key={index} className="relative group w-28 h-28 rounded-lg overflow-hidden border border-gray-100 shadow-sm">
              <div className="w-full h-full relative">
                <video src={url} className="w-full h-full object-cover" controls />
              </div>

              <button
                onClick={() => handleRemoveVideo(index)}
                className="absolute top-2 right-2 bg-white/90 dark:bg-slate-800 p-1 rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                title="Remover vídeo"
              >
                <IoTrashBinOutline className="text-base text-red-600" />
              </button>

              <div className="absolute left-2 bottom-2 bg-black/30 text-white text-xs px-2 py-0.5 rounded">
                {index + 1}
              </div>
            </div>
          ))}

          <label
            htmlFor="video-upload"
            className="flex items-center justify-center w-28 h-28 rounded-lg border-2 border-dashed border-gray-200 hover:bg-gray-50 cursor-pointer"
          >
            <div className="text-center">
              <IoIosAttach className="mx-auto text-2xl text-gray-500" />
              <span className="text-xs mt-1 block text-gray-600">Adicionar</span>
            </div>
            <input
              id="video-upload"
              type="file"
              accept="video/*"
              onChange={handleAddVideos}
              className="hidden"
              multiple
            />
          </label>
          </div>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">Nome*</label>
          <input
            type="text"
            name="nome"
            value={produto.nome}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Categoria*</label>
          <select
            name="categoria.id"
            value={produto.categoria?.id}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            required
          >
            <option value="">Selecione uma categoria</option>
            {categorias.map(cat => (
              <option key={cat._id} value={cat._id}>{cat.nome}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Unidade*</label>
          <select
            name="un"
            value={produto.un}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            required
          >
            <option value="un">Unidade (un)</option>
            <option value="kg">Quilograma (kg)</option>
            <option value="g">Grama (g)</option>
            <option value="l">Litro (l)</option>
            <option value="ml">Mililitro (ml)</option>
            <option value="m">Metro (m)</option>
            <option value="cm">Centímetro (cm)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Marca</label>
          <input
            type="text"
            name="marca"
            value={produto.marca || ""}
            onChange={handleChange}
            className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
        </div>
      </div>
    </div>
  </div>

  {/* Códigos e Identificação */}
  <div className="rounded-2xl p-[1px] bg-gradient-to-r from-rose-400 via-yellow-400 to-emerald-400">
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-lg space-y-3 h-full">
      <h3 className="font-semibold text-lg">Códigos e Identificação</h3>

      <div>
        <label className="block text-sm font-medium mb-1">Código Interno</label>
        <input
          type="text"
          name="codigo_interno"
          value={produto.codigo_interno || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Código da Nota</label>
        <input
          type="text"
          name="codigo_da_nota"
          value={produto.codigo_da_nota || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Código de Barras</label>
        <input
          type="text"
          name="codigo_de_barras"
          value={produto.codigo_de_barras || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Código do Fornecedor</label>
        <input
          type="text"
          name="codigo_do_fornecedor"
          value={produto.codigo_do_fornecedor || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Endereçamento</label>
        <input
          type="text"
          name="enderecamento"
          value={produto.enderecamento || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>
    </div>
  </div>

  {/* Estoque */}
  <div className="rounded-2xl p-[1px] bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-600">
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-lg space-y-3 h-full">
      <h3 className="font-semibold text-lg">Estoque</h3>

      <div>
        <label className="block text-sm font-medium mb-1">Estoque Atual</label>
        <input
          type="number"
          name="estoque"
          value={produto.estoque || 0}
          onChange={handleNumberChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          min="0"
          step="0.01"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Estoque Mínimo</label>
        <input
          type="number"
          name="estoque_minimo"
          value={produto.estoque_minimo || 0}
          onChange={handleNumberChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          min="0"
          step="0.01"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Estoque Máximo</label>
        <input
          type="number"
          name="estoque_maximo"
          value={produto.estoque_maximo || 0}
          onChange={handleNumberChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          min="0"
          step="0.01"
        />
      </div>
    </div>
  </div>

  {/* Tributação */}
  <div className="rounded-2xl p-[1px] bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400">
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-lg space-y-3 h-full">
      <h3 className="font-semibold text-lg">Tributação</h3>

      <div>
        <label className="block text-sm font-medium mb-1">NCM</label>
        <input
          type="text"
          name="ncm"
          value={produto.ncm || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">CEST</label>
        <input
          type="text"
          name="cest"
          value={produto.cest || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">CST</label>
        <input
          type="text"
          name="cst"
          value={produto.cst || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">CFOP</label>
        <input
          type="text"
          name="cfop"
          value={produto.cfop || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Origem da Mercadoria</label>
        <select
          name="origem_da_mercadoria"
          value={produto.origem_da_mercadoria || "0"}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        >
          <option value="0">0 - Nacional</option>
          <option value="1">1 - Estrangeira - Importação direta</option>
          <option value="2">2 - Estrangeira - Adquirida no mercado interno</option>
        </select>
      </div>
    </div>
  </div>

  {/* Peso e Relacionamentos */}
  <div className="rounded-2xl p-[1px] bg-gradient-to-r from-cyan-400 via-sky-500 to-indigo-600">
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-lg space-y-3 h-full">
      <h3 className="font-semibold text-lg">Peso e Relacionamentos</h3>

      <div>
        <label className="block text-sm font-medium mb-1">Peso Bruto (kg)</label>
        <input
          type="number"
          name="peso_bruto_em_kg"
          value={produto.peso_bruto_em_kg || 0}
          onChange={handleNumberChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          min="0"
          step="0.001"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Peso Líquido (kg)</label>
        <input
          type="number"
          name="peso_liquido_em_kg"
          value={produto.peso_liquido_em_kg || 0}
          onChange={handleNumberChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          min="0"
          step="0.001"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Loja</label>
        <select
          name="produto_da_loja"
          value={produto.produto_da_loja || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        >
          <option value="">Selecione uma loja</option>
          {lojas.map(loja => (
            <option key={loja._id} value={loja._id}>{loja.nome}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Fornecedor</label>
        <select
          name="produto_do_fornecedor"
          value={produto.produto_do_fornecedor || ""}
          onChange={handleChange}
          className="w-full px-3 py-2 rounded-lg border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-300"
        >
          <option value="">Selecione um fornecedor</option>
          {fornecedores.map(fornecedor => (
            <option key={fornecedor._id} value={fornecedor._id}>{fornecedor.nome}</option>
          ))}
        </select>
      </div>
    </div>
  </div>

  {/* Flags e Opções */}
  <div className="rounded-2xl p-[1px] bg-gradient-to-r from-violet-400 via-fuchsia-500 to-pink-500">
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-lg space-y-3 h-full">
      <h3 className="font-semibold text-lg">Opções do Produto</h3>

      <div className="grid grid-cols-1 gap-3">
        {[
          { name: "produto_verify", label: "Produto Verificado" },
          { name: "produto_marcket", label: "Produto Market" },
          { name: "produto_de_dist", label: "Produto de Dist" },
          { name: "produto_shared", label: "Produto Compartilhado" },
          { name: "produto_servico", label: "Produto Serviço" },
          { name: "mostrar_no_super_market", label: "Mostrar no Super Market" }
        ].map(opt => (
          <label key={opt.name} className="flex items-center justify-between gap-3 bg-gray-50 rounded-lg p-2 border border-gray-100">
            <div className="text-sm font-medium">{opt.label}</div>

            <input
              type="checkbox"
              name={opt.name}
              checked={produto[opt.name as keyof Produto] as boolean}
              onChange={handleChange}
              className="h-4 w-4 accent-indigo-600 rounded focus:ring-2 focus:ring-indigo-300"
            />
          </label>
        ))}
      </div>
    </div>
  </div>
</div>


        {/* tabela de preços */}
        <div className="w-full">
          <h3 className="font-semibold text-lg mb-6">Tabelas de Preços</h3>

          {produto.tabelas_precos && produto.tabelas_precos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {produto.tabelas_precos.map((tabela, index) => (
                // Outer gradient border
                <div
                  key={index}
                  className="rounded-2xl p-[1px] bg-gradient-to-r from-indigo-500 via-pink-500 to-yellow-400 hover:scale-[1.01] transform transition-all duration-200"
                >
                  {/* Inner card */}
                  <div className="bg-white rounded-2xl shadow-lg p-5 flex flex-col justify-between gap-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        {/*   <div className="w-10 h-10 rounded-lg bg-white/60 flex items-center justify-center text-indigo-600 font-bold shadow-inner">
                  {index + 1}
                </div> */}
                        <div>
                          <label htmlFor={`nome-${index}`} className="text-xs font-medium text-gray-500 block">
                            Nome
                          </label>
                          <input
                            id={`nome-${index}`}
                            type="text"
                            className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-300 text-sm"
                            value={tabela.nome}
                            onChange={(e) => {
                              const novaLista = [...produto.tabelas_precos!];
                              novaLista[index].nome = e.target.value;
                              setProduto({ ...produto, tabelas_precos: novaLista });
                            }}
                            placeholder="Nome da Tabela"
                          />
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="inline-block text-xs px-3 py-1 rounded-full bg-indigo-50 text-indigo-700">
                          Tabela #{index + 1}
                        </span>
                      </div>
                    </div>

                    {/* Valor */}
                    <div>
                      <label htmlFor={`valor-${index}`} className="text-xs font-medium text-gray-500 block">
                        Valor
                      </label>
                      <div className="mt-1 relative">
                        <input
                          id={`valor-${index}`}
                          type="number"
                          className="w-full pr-3 pl-3 py-2 rounded-lg border border-gray-200 text-right focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
                          value={tabela.valor}
                          onChange={(e) => {
                            const novaLista = [...produto.tabelas_precos!];
                            novaLista[index].valor = e.target.value;
                            setProduto({ ...produto, tabelas_precos: novaLista });
                          }}
                          placeholder="0,00"
                        />
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">R$</div>
                      </div>
                    </div>

                    {/* Opções */}
                    <div className="flex flex-wrap gap-3 items-center">
                      {["mostrar", "precopj", "precopf", "promocional"].map((campo) => (
                        <label
                          key={campo}
                          className="flex items-center gap-2 text-sm text-gray-700 bg-gray-50 px-3 py-1 rounded-lg border border-gray-100"
                        >
                          <input
                            type="checkbox"
                            checked={(tabela as any)[campo]}
                            onChange={(e) => {
                              const novaLista = [...produto.tabelas_precos!];
                              (novaLista[index] as any)[campo] = e.target.checked;
                              setProduto({ ...produto, tabelas_precos: novaLista });
                            }}
                            className="h-4 w-4 accent-indigo-600 rounded"
                          />
                          <span className="text-xs font-medium">
                            {campo === "mostrar" ? "Mostrar" : campo.toUpperCase()}
                          </span>
                        </label>
                      ))}

                      {/* small action buttons */}
                    {/*   <div className="ml-auto flex gap-2">
                        <button
                          type="button"
                          className="text-xs px-3 py-1 rounded-lg bg-gradient-to-r from-indigo-600 to-pink-500 text-white shadow-sm hover:brightness-105 transition"
                          onClick={() => {
                            // exemplo de ação extra (se precisar)
                            console.log("Ação rápida:", index);
                          }}
                        >
                          Ação
                        </button>
                        <button
                          type="button"
                          className="text-xs px-3 py-1 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
                          onClick={() => {
                            const novaLista = produto.tabelas_precos!.filter((_, i) => i !== index);
                            setProduto({ ...produto, tabelas_precos: novaLista });
                          }}
                        >
                          Remover
                        </button>
                      </div> */}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">Nenhuma tabela de preços cadastrada.</p>
          )}
        </div>



        {/* Botões */}
        <div className="flex gap-4 mt-6">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-red text-white rounded-lg hover:bg-red-600"
          >
            Fechar
          </button>
          <button
            onClick={updateProduct}
            className="w-full px-4 py-2 bg-green text-white rounded-lg hover:bg-green-600"
            disabled={!produto.nome || !produto.un || !produto.tabelas_precos?.length}
          >
            {productId ? "Atualizar" : "Criar"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalEditProduct;