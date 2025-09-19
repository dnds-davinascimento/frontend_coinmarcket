"use client";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import Swal from "sweetalert2";
import Image from "next/image";
import { IoIosAttach } from "react-icons/io";
import { IoTrashBinOutline } from "react-icons/io5";
import { uploadFile, validateFile } from '@/services/s3Service';


interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  categorias: Array<{ _id: string; nome: string }>;
  lojas: Array<{ _id: string; nome: string }>;
  fornecedores: Array<{ _id: string; nome: string }>;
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

interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}

const lojas = [
  { _id: "1", nome: "Loja 1" },
  { _id: "2", nome: "Loja 2" },
  { _id: "3", nome: "Loja 3" },
  { _id: "4", nome: "Loja 4" },
  { _id: "5", nome: "Loja 5" },
]
const fornecedores = [
  { _id: "1", nome: "Fornecedor 1" },
  { _id: "2", nome: "Fornecedor 2" },
  { _id: "3", nome: "Fornecedor 3" },
  { _id: "4", nome: "Fornecedor 4" },
  { _id: "5", nome: "Fornecedor 5" },
]



const ModalCreateProduct: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();

  // Estado inicial do produto
  const [produto, setProduto] = useState({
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
    produto_de_rota: false,
    produto_shared: false,
    produto_servico: false,
    mostrar_no_super_market: false,
  });
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [fileUrls, setFileUrls] = useState<string[]>([]);

  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }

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
    setProduto(prev => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };

  const createProduct = async () => {
    setLoading(true);
    let imageUrls = [];


    for (const file of files) {
      try {
        validateFile(file, {
          allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
          maxSize: 5 * 1024 * 1024 // 5MB
        });

        const { url, key } = await uploadFile(file, 'products');
        imageUrls.push({ url, key });
      } catch (error) {
        console.error(`Erro no upload do arquivo ${file.name}:`, error);
        // Continua com os outros arquivos mesmo se um falhar
      }
    }

    
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/products`,
        {
          produto: { ...produto, imgs: imageUrls }
        },
        { headers, withCredentials: true }
      );

      if (response.status === 201) {
        Swal.fire({
          icon: "success",
          title: "Produto criado com sucesso!",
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
          produto_de_rota: false,
          produto_shared: false,
          produto_servico: false,
          mostrar_no_super_market: false,
        });
        setFiles([]);
        setFileUrls([]);


        onClose();
      }
    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao criar produto",
        });
      }
    } finally {
      setLoading(false);
    }


  };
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
}, [headers, setLoading]);

useEffect(() => {
  fetchCategorias();
}, [fetchCategorias]);


  const handleChangeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    // Converte FileList para array e filtra apenas imagens
    const newFiles = Array.from(selectedFiles).filter(file =>
      file.type.startsWith('image/')
    );

    // Limpa URLs anteriores
    fileUrls.forEach(url => URL.revokeObjectURL(url));

    // Adiciona novos arquivos e URLs
    setFiles(prev => [...prev, ...newFiles]);
    setFileUrls(prev => [
      ...prev,
      ...newFiles.map(file => URL.createObjectURL(file))
    ]);
  };

  const handleRemoveFile = (index: number) => {
    // Libera a URL da memória
    URL.revokeObjectURL(fileUrls[index]);

    // Remove o arquivo e sua URL dos estados
    setFiles(prev => prev.filter((_, i) => i !== index));
    setFileUrls(prev => prev.filter((_, i) => i !== index));
  };



  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-6xl w-full overflow-y-auto max-h-[90vh]">
        <h2 className="text-xl font-bold mb-4">Criar Novo Produto</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Informações Básicas */}
          <div className="space-y-4 border p-4 rounded-lg">
            <h3 className="font-semibold">Informações Básicas</h3>

            <div className="flex flex-wrap gap-4">
  {fileUrls.map((url, index) => (
    <div key={index} className="relative group">
      <div className="rounded-lg overflow-hidden w-28 h-28 relative">
        <Image
          className="object-cover"
          src={url}
          alt={`Preview ${index + 1}`}
          fill
        />
      </div>
      <button
        onClick={() => handleRemoveFile(index)}
        className="absolute top-1 right-1 bg-red text-black rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <IoTrashBinOutline className="text-lg" color="#000" />
      </button>
      <span className="absolute bottom-1 left-1 bg-black bg-opacity-50 text-white text-xs px-1 rounded">
        {files[index]?.name.substring(0, 10)}...
      </span>
    </div>
  ))}
  
  <label className="cursor-pointer flex items-center justify-center w-28 h-28 border-2 border-dashed rounded-lg hover:bg-gray-50">
    <div className="text-center">
      <IoIosAttach className="mx-auto text-2xl" />
      <span className="text-xs mt-1">Adicionar</span>
    </div>
    <input
      type="file"
      accept="image/*"
      onChange={handleChangeFile}
      className="hidden"
      id="file-upload"
      multiple // Permite seleção múltipla
    />
  </label>
</div>

            <div>
              <label className="block text-sm font-medium mb-1">Nome*</label>
              <input
                type="text"
                name="nome"
                value={produto.nome}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Categoria*</label>
              <select
                name="categoria.id"
                value={produto.categoria.id}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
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
                className="w-full px-3 py-2 border rounded-lg"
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
                value={produto.marca}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>

          {/* Códigos e Identificação */}
          <div className="space-y-4 border p-4 rounded-lg">
            <h3 className="font-semibold">Códigos e Identificação</h3>

            <div>
              <label className="block text-sm font-medium mb-1">Código Interno</label>
              <input
                type="text"
                name="codigo_interno"
                value={produto.codigo_interno}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Código da Nota</label>
              <input
                type="text"
                name="codigo_da_nota"
                value={produto.codigo_da_nota}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Código de Barras</label>
              <input
                type="text"
                name="codigo_de_barras"
                value={produto.codigo_de_barras}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Código do Fornecedor</label>
              <input
                type="text"
                name="codigo_do_fornecedor"
                value={produto.codigo_do_fornecedor}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Endereçamento</label>
              <input
                type="text"
                name="enderecamento"
                value={produto.enderecamento}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>
          </div>

          {/* Estoque */}
          <div className="space-y-4 border p-4 rounded-lg">
            <h3 className="font-semibold">Estoque</h3>

            <div>
              <label className="block text-sm font-medium mb-1">Estoque Atual</label>
              <input
                type="number"
                name="estoque"
                value={produto.estoque}
                onChange={handleNumberChange}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Estoque Mínimo</label>
              <input
                type="number"
                name="estoque_minimo"
                value={produto.estoque_minimo}
                onChange={handleNumberChange}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Estoque Máximo</label>
              <input
                type="number"
                name="estoque_maximo"
                value={produto.estoque_maximo}
                onChange={handleNumberChange}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* Preços */}
          <div className="space-y-4 border p-4 rounded-lg">
            <h3 className="font-semibold">Preços</h3>

            <div>
              <label className="block text-sm font-medium mb-1">Preço de Custo*</label>
              <input
                type="number"
                name="preco_de_custo"
                value={produto.preco_de_custo}
                onChange={handleNumberChange}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Preço de Venda*</label>
              <input
                type="number"
                name="preco_de_venda"
                value={produto.preco_de_venda}
                onChange={handleNumberChange}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">ICMS (%)</label>
              <input
                type="number"
                name="icms"
                value={produto.icms}
                onChange={handleNumberChange}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
                max="100"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">IPI (%)</label>
              <input
                type="number"
                name="ipi"
                value={produto.ipi}
                onChange={handleNumberChange}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
                max="100"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Frete</label>
              <input
                type="number"
                name="frete"
                value={produto.frete}
                onChange={handleNumberChange}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* Tributação */}
          <div className="space-y-4 border p-4 rounded-lg">
            <h3 className="font-semibold">Tributação</h3>

            <div>
              <label className="block text-sm font-medium mb-1">NCM</label>
              <input
                type="text"
                name="ncm"
                value={produto.ncm}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">CEST</label>
              <input
                type="text"
                name="cest"
                value={produto.cest}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">CST</label>
              <input
                type="text"
                name="cst"
                value={produto.cst}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">CFOP</label>
              <input
                type="text"
                name="cfop"
                value={produto.cfop}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Origem da Mercadoria</label>
              <select
                name="origem_da_mercadoria"
                value={produto.origem_da_mercadoria}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="0">0 - Nacional</option>
                <option value="1">1 - Estrangeira - Importação direta</option>
                <option value="2">2 - Estrangeira - Adquirida no mercado interno</option>
              </select>
            </div>
          </div>

          {/* Peso e Relacionamentos */}
          <div className="space-y-4 border p-4 rounded-lg">
            <h3 className="font-semibold">Peso e Relacionamentos</h3>

            <div>
              <label className="block text-sm font-medium mb-1">Peso Bruto (kg)</label>
              <input
                type="number"
                name="peso_bruto_em_kg"
                value={produto.peso_bruto_em_kg}
                onChange={handleNumberChange}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
                step="0.001"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Peso Líquido (kg)</label>
              <input
                type="number"
                name="peso_liquido_em_kg"
                value={produto.peso_liquido_em_kg}
                onChange={handleNumberChange}
                className="w-full px-3 py-2 border rounded-lg"
                min="0"
                step="0.001"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Loja</label>
              <select
                name="produto_da_loja"
                value={produto.produto_da_loja}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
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
                value={produto.produto_do_fornecedor}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="">Selecione um fornecedor</option>
                {fornecedores.map(fornecedor => (
                  <option key={fornecedor._id} value={fornecedor._id}>{fornecedor.nome}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Flags e Opções */}
          <div className="space-y-4 border p-4 rounded-lg">
            <h3 className="font-semibold">Opções do Produto</h3>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="produto_verify"
                checked={produto.produto_verify}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <label className="ml-2 text-sm font-medium">Produto Verificado</label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="produto_marcket"
                checked={produto.produto_marcket}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <label className="ml-2 text-sm font-medium">Produto Market</label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="produto_de_rota"
                checked={produto.produto_de_rota}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <label className="ml-2 text-sm font-medium">Produto de Rota</label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="produto_shared"
                checked={produto.produto_shared}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <label className="ml-2 text-sm font-medium">Produto Compartilhado</label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="produto_servico"
                checked={produto.produto_servico}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <label className="ml-2 text-sm font-medium">Produto Serviço</label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="mostrar_no_super_market"
                checked={produto.mostrar_no_super_market}
                onChange={handleChange}
                className="h-4 w-4"
              />
              <label className="ml-2 text-sm font-medium">Mostrar no Super Market</label>
            </div>
          </div>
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
            onClick={createProduct}
            className="w-full px-4 py-2 bg-green text-white rounded-lg hover:bg-green-600"
            disabled={!produto.nome || !produto.un || !produto.preco_de_custo || !produto.preco_de_venda}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalCreateProduct;