// pages/vendaId.tsx
"use client"
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { cartService } from '@/services/cartService';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuthHeaders } from '@/app/hooks/useAuthHeaders';
import { IoIosAttach } from 'react-icons/io';
import { IoTrashBinOutline } from 'react-icons/io5';
import { ResponseError } from "@/types/responseError";
import { uploadFileToS3 } from "@/services/s3Service";
// Interfaces organizadas por relacionamento lógico
interface Endereco {
  logradouro: string;
  numero: string;
  bairro: string;
  descricaoCidade: string;
  estado: string;
  cep: string;
  _id: string;
}

interface PessoaBase {
  endereco: Endereco[];
}

interface Emitente extends PessoaBase {
  _id: string;
  cnpj: string;
  razao_social: string;
  regime_tributario: string;
}

interface Consumidor extends PessoaBase {
  id: string;
  cpf: string;
  nome: string;
  email: string;
  contato: string;
}

interface FormaPagamento {
  metodo: string;
  pagar_no_local: boolean;
  status: string;
  valor: number;
  _id: string;
}

interface RegistroTemporal {
  usuario: string;
  data: string;
  _id: string;
}

interface EstagioProcesso extends RegistroTemporal {
  acao: string;
  tempo_do_processo: string;
}

interface Historico extends RegistroTemporal {
  acao: string;
}

interface Produto {
  _id: string;
  nome: string;
  quantidade: number;
  un: string;
  preco_de_venda: number;
  desconto: number;
  precoTotal: number;
  estoque: number;
  status: string;
  qt_devolucao: number;
  produto_de_rota: boolean;
  produto_servico: boolean;
}
interface anexos {
  _id: string;
  data: Date;
  usuario: string;
  nome: string;
  observacao?: string;
  url: string;
  key?: string;
}

interface Venda {
  emitente: Emitente;
  consumidor: Consumidor;
  _id: string;
  formas_de_pagamento_array: FormaPagamento[];
  estagio_do_processo: EstagioProcesso[];
  anexos?: anexos[];
  status_venda: string;
  descricao: string;
  historico: Historico[];
  ItensTotal: number;
  produtos: Produto[];
  valorTotal: number;
  valor_de_Desconto: number;
  prazo_de_entrega: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// Componente principal
export default function VendaDetalhes() {
  const { headers } = useAuthHeaders();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [venda, setVenda] = useState<Venda | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [tipoAnexo, setTipoAnexo] = useState<string>("");
  const [observacao, setObservacao] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [uploadResult, setUploadResult] = useState<null | { url: string; key: string }>(null);
  const fetchVenda = async () => {
    if (!id) return;
    try {
      const response = await cartService.getOrderDetails(id);
      setVenda(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchVenda();
  }, [id]);
  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }

  // Funções auxiliares
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };
  // Estados de loading e error
  if (loading) return <div className="p-4 text-center">Carregando...</div>;
  if (error) return <div className="p-4 text-red-500">Erro: {error}</div>;
  if (!venda) return <div className="p-4">Nenhuma venda encontrada</div>;

  // Componentes reutilizáveis
  const EnderecoSection = ({ endereco }: { endereco: Endereco }) => (
    <div>
      <p><span className="font-semibold">Endereço:</span> {endereco.logradouro}, {endereco.numero}</p>
      <p><span className="font-semibold">Bairro:</span> {endereco.bairro}</p>
      <p><span className="font-semibold">Cidade/Estado:</span> {endereco.descricaoCidade}/{endereco.estado}</p>
      <p><span className="font-semibold">CEP:</span> {endereco.cep}</p>
    </div>
  );

  const TimelineItem = ({ item, color }: { item: RegistroTemporal & { acao: string; tempo_do_processo?: string }, color: string }) => (
    <div className={`border-l-4 border-${color}-500 pl-4 py-2`}>
      <p className="font-semibold">{item.acao}</p>
      <p className="text-sm text-gray-600">{item.usuario} - {formatDate(item.data)}</p>
      {item.tempo_do_processo && <p className="text-sm text-gray-600">Tempo: {item.tempo_do_processo}</p>}
    </div>
  );

  /* função para avançar processo */
  const handleAdvanceStage = async (id: string) => {
    if (!id) {
      Swal.fire({ icon: "error", text: "ID da venda não encontrado", customClass: { confirmButton: "bg-red text-white" } });
      return;
    }
    setLoading(true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/advanceProcess/${id}`,
        {},
        {
          headers,
          withCredentials: true,
        }
      );
      Swal.fire({ icon: "success", title: "", customClass: { confirmButton: "bg-green text-white" } });
      fetchVenda(); // Recarrega os dados da venda após avançar o estágio

    } catch (err: any) {
      Swal.fire({ icon: "error", text: err?.response?.data?.msg || "Erro ao aprovar cliente", customClass: { confirmButton: "bg-red text-white" } });
    } finally {
      setLoading(false);
    }
  };
  const handleAnexarDocumento = async (event) => {
    event.preventDefault();
    if (!selectedFile || !tipoAnexo) {
      Swal.fire({ icon: "error", text: "Selecione um arquivo e informe o tipo de anexo", customClass: { confirmButton: "bg-red text-white" } });
      return;
    }
    setIsLoading(true);
    try {
      const uploadResult = await uploadFileToS3(selectedFile, "anexos");
      const uploadData = {
        tipo: tipoAnexo,
        observacao: observacao,
        url: uploadResult.url,
        key: uploadResult.key,
      };
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/attachDocument/${venda._id}`,
        uploadData,
        { headers, withCredentials: true }
      );
      if (response.status === 200) {
        Swal.fire({ icon: "success", text: "Documento anexado com sucesso!", customClass: { confirmButton: "bg-green text-white" } });
        setSelectedFile(null);
        setFilePreview(null);
        setTipoAnexo("");
        setObservacao("");
        setUploadResult(uploadResult);
        fetchVenda()
      } else {
        Swal.fire({ icon: "error", text: "Erro ao anexar documento", customClass: { confirmButton: "bg-red text-white" } });
      }
    } catch (error) {
      
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao carregar categorias",
          customClass: {
            confirmButton: "bg-red-500 text-white",
          },
        });
      }
    } finally {
      setIsLoading(false);
    }
  }
  const handleChangeFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (file.type.startsWith("image/")) {
        setFilePreview(URL.createObjectURL(file));
      } else {
        setFilePreview(null);
      }
    }
  };
  const handleRemoveFile = async (keyAnexo: string) => {
    try {
      /*  await deleteFile(key); */
      const removeKey = {
        key: keyAnexo
      }
      
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/removeAttach/${venda._id}`,
        removeKey,
        { headers, withCredentials: true }
      );
      if (response.status === 200) {
        Swal.fire({ icon: "success", text: "Documento removido com sucesso!", customClass: { confirmButton: "bg-green text-white" } });
        setSelectedFile(null);
        setFilePreview(null);
        setTipoAnexo("");
        setObservacao("");
        setUploadResult(uploadResult);
      } else {
        Swal.fire({ icon: "error", text: "Erro ao remover documento", customClass: { confirmButton: "bg-red text-white" } });
      }
    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao carregar categorias",
          customClass: {
            confirmButton: "bg-red-500 text-white",
          },
        });
      }
    } finally {
      setIsLoading(false);
    }


  }
  const formatarValor = (valor) =>
    Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  return (
    <div className="container mx-auto p-4 max-w-6xl">
      {/* Cabeçalho */}
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Detalhes da Venda</h1>
        <Link href="/vendas" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
          Voltar
        </Link>
      </header>

      {/* Seção de Informações Básicas */}
      <section className="mb-8 bg-white p-4 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Informações da Venda</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            {/* <p><span className="font-semibold">ID:</span> {venda._id}</p> */}
            <p><span className="font-semibold">Status:</span> <span className="capitalize">{venda.status_venda}</span></p>
            <p><span className="font-semibold">Data:</span> {formatDate(venda.createdAt)}</p>
          </div>
          <div>
            <p><span className="font-semibold">Valor Total:</span> {formatCurrency(venda.valorTotal)}</p>
            {/* <p><span className="font-semibold">Desconto:</span> {formatCurrency(venda.valor_de_Desconto)}</p> */}
            <p><span className="font-semibold">Prazo de Entrega:</span> {formatDate(venda.prazo_de_entrega)}</p>
          </div>
        </div>
        {venda.descricao && (
          <div className="mt-4">
            <p><span className="font-semibold">Descrição:</span> {venda.descricao}</p>
          </div>
        )}
      </section>

      {/* Seções organizadas em grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emitente */}
        <section className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Emitente</h2>
          <div className="space-y-2">
            <p><span className="font-semibold">Razão Social:</span> {venda.emitente.razao_social}</p>
            <p><span className="font-semibold">CNPJ:</span> {venda.emitente.cnpj}</p>
            <p><span className="font-semibold">Regime Tributário:</span> {venda.emitente.regime_tributario}</p>
            <EnderecoSection endereco={venda.emitente.endereco[0]} />
          </div>
        </section>

        {/* Consumidor */}
        <section className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Consumidor</h2>
          <div className="space-y-2">
            <p><span className="font-semibold">Nome:</span> {venda.consumidor.nome}</p>
            <p><span className="font-semibold">CPF:</span> {venda.consumidor.cpf}</p>
            <p><span className="font-semibold">Email:</span> {venda.consumidor.email}</p>
            <p><span className="font-semibold">Contato:</span> {venda.consumidor.contato}</p>
            <EnderecoSection endereco={venda.consumidor.endereco[0]} />
          </div>
        </section>
      </div>

      {/* Produtos */}
      <section className="my-6 bg-white p-4 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Produtos ({venda.ItensTotal})</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Produto</th>
                <th className="px-4 py-2 text-center">Quantidade</th>
                <th className="px-4 py-2 text-right">Preço Unitário</th>
                <th className="px-4 py-2 text-right">Desconto</th>
                <th className="px-4 py-2 text-right">Total</th>
                <th className="px-4 py-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {venda.produtos.map((produto) => (
                <tr key={produto._id} className="border-t">
                  <td className="px-4 py-2">{produto.nome}</td>
                  <td className="px-4 py-2 text-center">{produto.quantidade} {produto.un}</td>
                  <td className="px-4 py-2 text-right">{formatCurrency(produto.preco_de_venda)}</td>
                  <td className="px-4 py-2 text-right">{formatCurrency(produto.desconto)}</td>
                  <td className="px-4 py-2 text-right">{formatCurrency(produto.precoTotal)}</td>
                  <td className="px-4 py-2 text-center"><span className="capitalize">{produto.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pagamento */}
      <section className="mb-6 bg-white p-4 rounded-lg shadow">
        <div className="mb-8">
          <h3 className="font-bold text-lg mb-4">Formas de Pagamento</h3>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead>
                <tr className="bg-gray-50">
                  <th className="py-3 px-4 text-left">Metodo</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {venda.formas_de_pagamento_array.map((pagamento, index) => (
                  <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                    <td className="py-3 px-4">{pagamento.metodo}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${pagamento.status === "em análise"
                        ? "bg-yellow-100 text-yellow-800"
                        : pagamento.status === "aprovado"
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                        }`}>
                        {pagamento.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">{formatarValor(pagamento.valor)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-100 font-bold">
                  <td className="py-3 px-4" colSpan={2}>Total</td>
                  <td className="py-3 px-4 text-right">{formatarValor(venda.valorTotal)}</td>
                </tr>


              </tfoot>

            </table>
          </div>



        </div>
      </section>

      {/* Anexos de documentos */}
      <section className="bg-white p-4 rounded-lg shadow border-2 border-green-200">
        {/* ANEXOS JÁ ENVIADOS */}
        {venda?.anexos?.length > 0 && (
          <div className="mt-8">
            <h3 className="font-bold text-lg mb-4">Anexos já enviados</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {venda.anexos.map((anexo) => {
                const isPDF = anexo.url.endsWith('.pdf');
                const tipoLabel = {
                  comprovante_pagamento: "Comprovante de Pagamento",
                  nota_fiscal: "Nota Fiscal",
                  comprovante_entrega: "Comprovante de Entrega",
                  outro: "Outro"
                }[anexo.nome] || anexo.nome;

                return (
                  <div key={anexo._id} className="group relative border p-4 rounded shadow">
                    <p className="font-semibold mb-2">{tipoLabel}</p>
                    {isPDF ? (
                      <>
                        <a
                          href={anexo.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline"
                        >
                          Visualizar PDF
                        </a>
                        <button
                          onClick={() => handleRemoveFile(anexo.key)}
                          className="absolute top-1 right-1 bg-red text-black rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <IoTrashBinOutline className="text-lg" color="#000" />
                        </button>
                      </>
                    ) : (
                      <>
                        <img
                          src={anexo.url}
                          alt={anexo.nome}
                          className="w-full h-40 object-cover rounded"
                        />
                        <button
                          onClick={() => handleRemoveFile(anexo.key)}
                          className="absolute top-1 right-1 bg-red text-black rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <IoTrashBinOutline className="text-lg" color="#000" />
                        </button>
                      </>
                    )}
                    {anexo.observacao && (
                      <p className="text-sm text-gray-600 mt-2">
                        Observação: {anexo.observacao}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      Enviado por {anexo.usuario} em {new Date(anexo.data).toLocaleString("pt-BR")}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {/* ANEXOS DE COMPROVANTES */}
        <div className="mt-8">
          <h3 className="font-bold text-lg mb-4">Anexar Documentos</h3>



          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {/* Tipo do anexo */}
            <div>
              <label className="block font-semibold mb-1">Tipo de Anexo</label>
              <select
                className="w-full border rounded px-3 py-2"
                name="nome"
                value={tipoAnexo}
                onChange={(e) => setTipoAnexo(e.target.value)}
              >
                <option value="">Selecione</option>
                <option value="comprovante_pagamento">Comprovante de Pagamento</option>
                <option value="nota_fiscal">Nota Fiscal</option>
                <option value="comprovante_entrega">Comprovante de Entrega</option>
                <option value="outro">Outro</option>
              </select>
            </div>

            {/* Observação (opcional) */}
            <div>
              <label className="block font-semibold mb-1">Observação</label>
              <input
                type="text"
                className="w-full border rounded px-3 py-2"
                placeholder="Informações adicionais (opcional)"
                name="observacao"
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
              />
            </div>
          </div>

          {/* Upload do arquivo */}
          <div className="mb-4">
            <label className="block font-semibold mb-1 mb-2">Arquivo</label>

            {!selectedFile ? (
              <label className="cursor-pointer flex items-center justify-center w-28 h-28 border-2 border-dashed rounded-lg hover:bg-gray-50">
                <div className="text-center">
                  <IoIosAttach className="mx-auto text-2xl" />
                  <span className="text-xs mt-1">Adicionar Docs</span>
                </div>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleChangeFile}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex items-center gap-4">
                {filePreview ? (
                  <>
                    <img src={filePreview} alt="preview" className="w-28 h-28 object-cover rounded-lg" />

                  </>
                ) : (
                  <div className="w-28 h-28 flex items-center justify-center border rounded-lg bg-gray-100 text-sm">
                    {selectedFile.name}
                  </div>
                )}

              </div>
            )}
          </div>

          {/* Botão de envio */}
          <div className="flex justify-end">
            <button
              type="button"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
              disabled={!selectedFile || !tipoAnexo || isLoading}
              onClick={handleAnexarDocumento}
            >
              {isLoading ? "Anexando..." : "Anexar Documento"}
            </button>
          </div>
        </div>
      </section>



      {/* Estágio do Processo - Seção destacada */}
      <section className="bg-white p-4 rounded-lg shadow border-2 border-green-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Estágio do Processo</h2>
          <button
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
            onClick={() => handleAdvanceStage(venda._id)}
          >
            Avançar Estágio
          </button>
        </div>

        <div className="space-y-3">
          {venda.estagio_do_processo.map((estagio) => (
            <TimelineItem key={estagio._id} item={estagio} color="green" />
          ))}
        </div>

      </section>
      {/* Histórico */}
      <section className="mb-6 bg-white p-4 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Histórico</h2>
        <div className="space-y-3">
          {venda.historico.map((item) => (
            <TimelineItem key={item._id} item={item} color="blue" />
          ))}
        </div>
      </section>
    </div>
  );
}