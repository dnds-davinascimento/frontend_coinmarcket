"use client";
import React, { useState, useRef, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, ChevronRight } from "lucide-react"; // icones legais
import Link from "next/link";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "@/app/hooks/useAuthHeaders";
import NotaEntrega from "../Notas/notaEntrega";
import { useReactToPrint } from 'react-to-print';
import { IoTrashBinOutline } from "react-icons/io5";
import { IoIosAttach } from "react-icons/io";
import { ResponseError } from "@/types/responseError";
import { uploadFileToS3 } from "@/services/s3Service";

interface IEntregaAnexo {
  _id: string;
  data: Date;
  usuario: string;
  nome: "comprovante_entrega" | "outro";
  observacao?: string;
  url: string;
  key?: string;
}

interface IEntregaHistorico {
  usuario: string;
  data: Date;
  acao: string;
}

interface IEntregaProduto {
  _id: string;
  nome: string;
  quantidade: number;
  status: "entregue" | "pendente" | "devolvido";
  observacao?: string;
}

interface IObservacao {
  _id: string;
  data: Date;
  usuario: string;
  texto: string;
}

interface IEntrega {
  _id: string;
  filial?: string;
  sequencia: number;
  codigo_Cliente?: number;
  consumidor_nome?: string;
  consumidor_email?: string;
  consumidor_contato?: string;
  numero_nf: string;
  tipo_Operacao: string;
  tipo_Selecionado: string;
  levarMaquina: boolean;
  parcelas: number;
  vendedor: {
    id: string;
    nome: string;
  };
  responsavelPorReceber: {
    nome: string;
    telefone: string;
  };
  endereco_entrega: {
    logradouro: string;
    numero: string;
    bairro: string;
    descricaoCidade: string;
    estado: string;
    cep: string;
  };
  status_entrega: "pendente" | "em_transporte" | "entregue" | "devolvido" | "cancelada";
  data_entrega?: Date;
  data_confirmacao_cliente?: Date;
  produtos: IEntregaProduto[];
  anexos?: IEntregaAnexo[];
  historico: IEntregaHistorico[];
  observacoes?: IObservacao[];
  createdAt: Date;
  updatedAt: Date;
}
function isResponseError(error: unknown): error is ResponseError {
  return (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as ResponseError).response?.data?.msg === "string"
  );
}
export default function EntregaDetalhes() {
  const { headers } = useAuthHeaders();
  const searchParams = useSearchParams();
  const entregaId = searchParams.get("id");
  const [entrega, setEntrega] = useState<IEntrega | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const componentRef = useRef<HTMLDivElement>(null);
  const [newObs, setNewObs] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [tipoAnexo, setTipoAnexo] = useState<string>("");
  const [observacao, setObservacao] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [uploadResult, setUploadResult] = useState<null | { url: string; key: string }>(null);
  const [showHistorico, setShowHistorico] = useState(false);
  const [showObservacoes, setShowObservacoes] = useState(false);
  const handlePrint = useReactToPrint({
    documentTitle: "Entrega Detail",
    bodyClass: "print-body",
    contentRef: componentRef,
  });

  const fetchEntrega = async () => {
    if (!entregaId) return;
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getEntregasDetails/${entregaId}`,
        { headers, withCredentials: true }
      );
      if (response.status === 200) {
        setEntrega(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntrega();
  }, [entregaId]);
  if (loading) return <div className="p-4 text-center">Carregando...</div>;
  if (error) return <div className="p-4 text-red-500">Erro: {error}</div>;
  if (!entrega) return <div className="p-4">Entrega não encontrada</div>;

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
  const handleAddObs = async () => {
    if (!newObs.trim()) {
      Swal.fire({
        icon: "warning",
        text: "A observação não pode ser vazia.",
        customClass: {
          confirmButton: "bg-yellow-500 text-white hover:bg-yellow-600",
        },
      });
      return;
    }
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/adicionarObservacao/${entregaId}`,
        { observacao: newObs },
        { headers, withCredentials: true }
      );
      if (response.status === 200) {
        fetchEntrega(); // Atualiza a entrega para mostrar a nova observação
        Swal.fire({
          icon: "success",
          text: "Observação adicionada com sucesso!",
          customClass: {
            confirmButton: "bg-green-500 text-white hover:bg-green-600",
          },
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        text: err instanceof Error ? err.message : "Erro ao adicionar observação",
        customClass: {
          confirmButton: "bg-red-500 text-white hover:bg-red-600",
        },
      });
    }
  };
  const handleAnexarDocumento = async (event) => {
    event.preventDefault();
    if (!selectedFile || !tipoAnexo) {
      Swal.fire({
        icon: "error",
        text: "Selecione um arquivo e informe o tipo de anexo",
        customClass: {
          confirmButton: "bg-red-500 text-white hover:bg-red-600",
        },
      });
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
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/attachDocumentEntrega/${entregaId}`,
        uploadData,
        { headers, withCredentials: true }
      );
      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          text: "Documento anexado com sucesso!",
          timer: 2000,
        });
        setSelectedFile(null);
        setFilePreview(null);
        setTipoAnexo("");
        setObservacao("");
        setUploadResult(uploadResult);
        fetchEntrega(); // Atualiza a entrega para mostrar o novo anexo
      }
    } catch (error) {

      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao carregar categorias",
          customClass: {
            confirmButton: "bg-red-500 text-white hover:bg-red-600",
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
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/removeAttachEntrega/${entregaId}`,
        removeKey,
        { headers, withCredentials: true }
      );
      if (response.status === 200) {
        Swal.fire({ icon: "success", text: "Documento removido com sucesso!", timer: 2000, });
        setSelectedFile(null);
        setFilePreview(null);
        setTipoAnexo("");
        setObservacao("");
        setUploadResult(uploadResult);
        fetchEntrega(); // Atualiza a entrega para mostrar o novo anexo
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




  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl space-y-8">

      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            📦 Detalhes da Entrega
          </h1>
          <p className="text-sm text-gray-500">Visualize as informações completas da entrega</p>
        </div>

        <div className="flex gap-3">
          {entrega && (
            <>
              <button
                onClick={handlePrint}
                className="bg-green-600 hover:bg-green-700 text-white font-medium px-5 py-2 rounded-md transition"
              >
                📄 Gerar PDF
              </button>

              <div ref={componentRef} className="hidden print:block">
                <NotaEntrega entrega={entrega} />
              </div>
            </>
          )}

          <Link
            href="/entregas"
            className="bg-gray-700 hover:bg-gray-800 text-white font-medium px-5 py-2 rounded-md transition"
          >
            🔙 Voltar
          </Link>
        </div>
      </header>

      {/* Informações da Entrega */}
      <section className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">🚚 Informações da Entrega</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
          <div className="space-y-2">
            <p><span className="font-semibold">Filial:</span> {entrega.filial || 'N/A'}</p>
            <p><span className="font-semibold">Status:</span> <span className="capitalize">{entrega.status_entrega}</span></p>
            <p><span className="font-semibold">Criado em:</span> {formatDate(entrega.createdAt.toString())}</p>
            <p><span className="font-semibold">Data da Entrega:</span> {entrega.data_entrega ? formatDate(entrega.data_entrega.toString()) : '---'}</p>
            <p><span className="font-semibold">Número da NF:</span> {entrega.numero_nf}</p>
            <p><span className="font-semibold">Sequência:</span> {entrega.sequencia}</p>
            <p><span className="font-semibold">Tipo de Operação:</span> {entrega.tipo_Operacao}</p>
            <p><span className="font-semibold">Tipo Selecionado:</span> {entrega.tipo_Selecionado}</p>

            {typeof entrega.levarMaquina !== 'undefined' && (
              <p><span className="font-semibold">Levar Máquina:</span> {entrega.levarMaquina ? 'Sim' : 'Não'}</p>
            )}
            {typeof entrega.parcelas !== 'undefined' && (
              <p><span className="font-semibold">Parcelas:</span> {entrega.parcelas}x</p>
            )}
          </div>

          <div className="space-y-2">
            <p><span className="font-semibold">Vendedor:</span> {entrega.vendedor.nome}</p>
          </div>
        </div>
      </section>

      {/* Informações do Cliente */}
      <section className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">👤 Informações do Cliente</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
          <div className="space-y-2">
            <p><span className="font-semibold">Código do Cliente:</span> {entrega.codigo_Cliente || 'N/A'}</p>
            <p><span className="font-semibold">Nome:</span> {entrega.consumidor_nome || 'N/A'}</p>
            <p><span className="font-semibold">Email:</span> {entrega.consumidor_email || 'N/A'}</p>
            <p><span className="font-semibold">Contato:</span> {entrega.consumidor_contato || 'N/A'}</p>
          </div>
          <div className="space-y-2">
            <p>
              <span className="font-semibold">Endereço:</span><br />
              {`${entrega.endereco_entrega.logradouro}, ${entrega.endereco_entrega.numero}, ${entrega.endereco_entrega.bairro}`}<br />
              {`${entrega.endereco_entrega.descricaoCidade}/${entrega.endereco_entrega.estado}, CEP ${entrega.endereco_entrega.cep}`}
            </p>
          </div>
          {(entrega.responsavelPorReceber?.nome || entrega.responsavelPorReceber?.telefone) && (
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">🙋 Responsável Por Receber</h2>
              {entrega.responsavelPorReceber?.nome && (
                <p><span className="font-semibold">Nome:</span> {entrega.responsavelPorReceber.nome}</p>
              )}
              {entrega.responsavelPorReceber?.telefone && (
                <p><span className="font-semibold">Telefone:</span> {entrega.responsavelPorReceber.telefone}</p>
              )}
            </div>
          )}
        </div>
      </section>





      {/* Anexos da Entrega */}
      <section className="bg-white p-4 rounded-lg shadow border-2 border-green-200">
        {entrega?.anexos?.length > 0 && (
          <div className="mt-8">
            <h3 className="font-bold text-lg mb-4">📎 Anexos já enviados</h3>
            {/* ANEXOS JÁ ENVIADOS */}
            {entrega?.anexos?.length > 0 && (
              <div className="mt-8">
                <h3 className="font-bold text-lg mb-4">Anexos já enviados</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {entrega.anexos.map((anexo) => {
                    const isPDF = anexo.url.endsWith('.pdf');
                    const tipoLabel = {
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
                              <IoTrashBinOutline className="text-lg" />
                            </button>
                          </>
                        ) : (
                          <>
                            <a href={anexo.url} target="_blank" rel="noopener noreferrer">
                              <img
                                src={anexo.url}
                                alt={anexo.nome}
                                className="w-full h-40 object-cover rounded cursor-pointer"
                              />
                            </a>
                            <button
                              onClick={() => handleRemoveFile(anexo.key)}
                              className="absolute top-1 right-1 bg-red text-black rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <IoTrashBinOutline className="text-lg" />
                            </button>
                          </>
                        )}


                        {anexo.observacao && (
                          <p className="text-sm text-gray-600 mt-2">Observação: {anexo.observacao}</p>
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
          </div>
        )}

        {/* Upload de novo anexo */}
        <div className="mt-8">
          <h3 className="font-bold text-lg mb-4">📂 Anexar Documento</h3>
          {/* UPLOAD DE NOVO ANEXO */}
          <div className="mt-8">
            <h3 className="font-bold text-lg mb-4">Anexar Documento</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              {/* Tipo do anexo */}
              <div>
                <label className="block font-semibold mb-1">Tipo de Anexo</label>
                <select
                  className="w-full border rounded px-3 py-2"
                  value={tipoAnexo}
                  onChange={(e) => setTipoAnexo(e.target.value)}
                >
                  <option value="">Selecione</option>
                  <option value="comprovante_entrega">Comprovante de Entrega</option>
                  <option value="canhotoAss">Canhoto Ass.</option>
                  <option value="outro">Outro</option>
                </select>
              </div>

              {/* Observação */}
              <div>
                <label className="block font-semibold mb-1">Observação</label>
                <input
                  type="text"
                  className="w-full border rounded px-3 py-2"
                  placeholder="Informações adicionais (opcional)"
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                />
              </div>
            </div>

            {/* Upload */}
            <div className="mb-4">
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
                    <img src={filePreview} alt="preview" className="w-28 h-28 object-cover rounded-lg" />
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
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
                disabled={!selectedFile || !tipoAnexo || isLoading}
                onClick={handleAnexarDocumento}
              >
                {isLoading ? "Anexando..." : "Anexar Documento"}
              </button>
            </div>
          </div>
        </div>
      </section>
      {/* Observações */}
      {entrega.observacoes && entrega.observacoes.length > 0 && (
        <section className="bg-white p-6 rounded-xl shadow-md border border-yellow-300">
          <div
            className="flex items-center justify-between cursor-pointer"
            onClick={() => setShowObservacoes(!showObservacoes)}
          >
            <h2 className="text-xl font-semibold text-gray-800">📝 Observações</h2>
            {showObservacoes ? <ChevronDown /> : <ChevronRight />}
          </div>

          {showObservacoes && (
            <div className="mt-4 space-y-4 text-sm text-gray-700">
              {entrega.observacoes.map((obs) => (
                <div key={obs._id} className="border-b pb-2">
                  <p className="whitespace-pre-wrap">{obs.texto}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Adicionado por <strong>{obs.usuario}</strong> em{" "}
                    {new Date(obs.data).toLocaleString("pt-BR")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Adicionar Observação */}
      <section className="bg-white p-6 rounded-xl shadow-md border border-blue-300">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">➕ Adicionar Observação</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Digite a observação..."
            className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
            value={newObs}
            onChange={(e) => setNewObs(e.target.value)}
          />
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 rounded-md transition"
            onClick={handleAddObs}
          >
            💬 Adicionar
          </button>
        </div>
      </section>
      {/* Histórico */}
      {entrega.historico && entrega.historico.length > 0 && (
        <section className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div
            className="flex items-center justify-between cursor-pointer"
            onClick={() => setShowHistorico(!showHistorico)}
          >
            <h2 className="text-xl font-semibold text-gray-800">📖 Histórico de Ações</h2>
            {showHistorico ? <ChevronDown /> : <ChevronRight />}
          </div>

          {showHistorico && (
            <div className="mt-4 space-y-4 text-sm text-gray-700">
              {entrega.historico.map((item, idx) => (
                <div key={idx} className="border-b pb-2">
                  <p><strong>{item.usuario}</strong> — {item.acao}</p>
                  <p className="text-xs text-gray-500">{formatDate(item.data.toString())}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

    </div>
  );

}

