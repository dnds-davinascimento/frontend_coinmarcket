// pages/rotaId.tsx
"use client"

import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useAuthHeaders } from '@/app/hooks/useAuthHeaders';
import { IoIosAttach } from 'react-icons/io';
import { IoTrashBinOutline } from 'react-icons/io5';
import { uploadFileToS3 } from '@/services/s3Service';
import { ResponseError } from '@/types/responseError';
import NotaRota from "../Notas/notaRota";
import { useReactToPrint } from 'react-to-print';
import ModalEditRota from '../Modals/ModalEditRotaId';
import type { Rota } from "@/types/rotas"; // Adjust the path as needed
import { ChevronDown, ChevronRight } from "lucide-react";
import { Id } from '@hello-pangea/dnd';


export default function RotaDetalhes() {
  const { headers } = useAuthHeaders();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');

  const idUser = typeof window !== 'undefined' ? localStorage.getItem("id") : null;
  const nameUser = typeof window !== 'undefined' ? localStorage.getItem("name") : null;
  const userType = typeof window !== 'undefined' ? localStorage.getItem("type") : null;
  const userCargo = typeof window !== 'undefined' ? localStorage.getItem("cargoUser") : null;
  const [rota, setRota] = useState<Rota | null>(null);


  const [showHistorico, setShowHistorico] = useState(false);
  const [showObservacoes, setShowObservacoes] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [tipoAnexo, setTipoAnexo] = useState<string>("");
  const [observacao, setObservacao] = useState<string>("");
  const [observacoes, setObservacoes] = useState<{ [entregaId: string]: string }>({});
  const [rotas, setRotas] = useState<Rota[]>([]); // estado para lista de rotas
  const [showTransferir, setShowTransferir] = useState<{ [entregaId: string]: boolean }>({});


  const [filters, setFilters] = useState({
    data: "",
    status: "pendente",
    motorista: "",
  });

  const componentRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    documentTitle: "Entrega Detail",
    bodyClass: "print-body",
    contentRef: componentRef,
  });

  const fetchRota = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/buscarRotaPorId/${id}`, {
        headers,
        withCredentials: true,
      });
      setRota(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRota();
  }, [id]);

  const isResponseError = (error: unknown): error is ResponseError => {
    return (
      typeof error === "object" &&
      error !== null &&
      'response' in error &&
      typeof (error as ResponseError).response?.data?.msg === 'string'
    );
  };

  const confirmarEntrega = async (entregaId: string, rotaId: string) => {

    try {
      setIsLoading(true);

      await axios.put(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/confirmarEntregas/${rotaId}`,
        {
          entregaId,
          nameUser,
          idUser
        }, // enviando rotaId no body
        { headers, withCredentials: true }
      );
      Swal.fire({
        icon: "success",
        text: "Entrega confirmada com sucesso!",
        timer: 2000,
        showConfirmButton: false,
      });
      fetchRota(); // atualizar dados da rota
    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro desconhecido",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };
  // formata data para dd/mm/aaaa
  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    // pega ano, mês e dia direto da string, ignorando o fuso
    const [year, month, day] = dateString.split("T")[0].split("-");
    return `${day}/${month}/${year}`;
  };
  /* função para carregar a lista de rotas */


  const fetchRotas = async () => {
    /* so fazer a chamada coso o cargo seja userCargo === "Supervisor de Logística */
    if (userCargo !== "Supervisor de Logística") return;


    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (filters.status) params.append("status", filters.status);


      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/listarRotas?${params.toString()}`,
        {
          headers: { ...headers, typeUser: userType || "", userId: idUser || "" },
          withCredentials: true,
        }
      );
      setRotas(res.data);
    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro desconhecido",
          customClass: {
            container: "swal-wide",
            confirmButton: "bg-blue-500 text-white hover:bg-blue-600",
          },
        });
      }
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchRotas();
  }, [filters]);





  // enviar anexo para uma entrega
  const handleUploadAnexo = async (entregaId: string) => {
    if (!selectedFile || !tipoAnexo) {
      Swal.fire({ icon: "error", text: "Selecione um arquivo e tipo do anexo!" });
      return;
    }

    try {
      setIsLoading(true);

      const uploadResult = await uploadFileToS3(selectedFile, "anexos");
      const uploadData = {
        tipo: tipoAnexo,
        observacao: observacao,
        url: uploadResult.url,
        key: uploadResult.key,
      };

      await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/attachDocumentEntrega/${entregaId}`,
        uploadData,
        { headers, withCredentials: true }
      );

      Swal.fire({ icon: "success", text: "Anexo adicionado!" });
      setSelectedFile(null);
      setTipoAnexo("");
      setObservacao("");
      fetchRota();
    } catch (error) {
      Swal.fire({ icon: "error", text: "Erro ao enviar anexo" });
    } finally {
      setIsLoading(false);
    }
  };

  // remover anexo de uma entrega
  const handleRemoveFile = async (keyAnexo: string, entregaId: string) => {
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
        Swal.fire({ icon: "success", text: "Documento removido com sucesso!", customClass: { confirmButton: "bg-green text-white" } });
        setSelectedFile(null);

        setTipoAnexo("");
        setObservacao("");

        fetchRota();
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
  // adicionar observação a uma entrega

  const handleAddObservacao = async (entregaId: string) => {
    const obs = observacoes[entregaId]?.trim();

    if (!obs) {
      Swal.fire({
        icon: "warning",
        text: "A observação não pode ser vazia.",
      });
      return;
    }

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/adicionarObservacao/${entregaId}`,
        { observacao: obs },
        { headers, withCredentials: true }
      );

      if (response.status === 200) {

        fetchRota();
        Swal.fire({ icon: "success", text: "Observação adicionada com sucesso!" });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        text: err instanceof Error ? err.message : "Erro ao adicionar observação",
      });
    }
  };
  // função para transferir entrega
  const handleTransferirEntrega = async (entregaId: string, novaRotaId: string) => {
    try {
      const confirm = await Swal.fire({
        title: "Transferir Entrega?",
        text: "Tem certeza que deseja transferir essa entrega para outra rota?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Sim, transferir",
        cancelButtonText: "Cancelar",
      });

      if (!confirm.isConfirmed) return;

      await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/transferirEntrega/${id}`,
        { entregaId, novaRotaId },
        { headers, withCredentials: true }
      );

      Swal.fire({ icon: "success", text: "Entrega transferida com sucesso!" });
      fetchRota(); // atualiza a tela
    } catch (error) {
      console.error(error);
      Swal.fire({ icon: "error", text: "Erro ao transferir entrega" });
    }
  };



  if (loading) return <div className="p-4 text-center">Carregando...</div>;
  if (error) return <div className="p-4 text-red-500">Erro: {error}</div>;
  if (!rota) return <div className="p-4">Nenhuma rota encontrada</div>;
  return (
    <div className="container mx-auto px-3 sm:px-6 py-6 max-w-6xl space-y-6">

      <ModalEditRota
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        rota={rota}
        onSave={fetchRota}
      />

      {/* Cabeçalho */}
      <header className="flex flex-col md:flex-row justify-between md:items-center gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">📦 Detalhes da Rota</h1>

        <div className="flex flex-wrap gap-2">
          {rota && (
            <>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-xl shadow-sm transition"
              >
                ✏️ Editar
              </button>

              <button
                onClick={handlePrint}
                className="bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2 rounded-xl shadow-sm transition"
              >
                🖨️ PDF
              </button>

              <div ref={componentRef} className="hidden print:block">
                <NotaRota rota={{
                  ...rota,
                  numero: Number(rota.numero),
                  data: new Date(rota.data),
                  entregas: rota.entregas.map(entrega => ({
                    ...entrega,
                    consumidor_nome: entrega.nome || "",
                    consumidor_contato: (entrega as any).consumidor_contato ?? ""
                  }))
                }} />
              </div>
            </>
          )}

          <Link
            href="/rotas"
            className="bg-gray-700 hover:bg-gray-800 text-white font-semibold px-5 py-2 rounded-xl shadow-sm transition"
          >
            ⬅️ Voltar
          </Link>
        </div>
      </header>

      {/* Dados da Rota */}
      <section className="bg-white rounded-2xl shadow-md p-5 sm:p-6 border border-gray-100 space-y-2">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3">🛣️ Informações da Rota</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-gray-700">
          <p><span className="font-medium text-gray-600">Número:</span> {rota.numero}</p>
          <p><span className="font-medium text-gray-600">Data:</span> {rota.data ? formatDate(rota.data) : ''}</p>
          <p><span className="font-medium text-gray-600">Status:</span> {rota.status}</p>
          <p><span className="font-medium text-gray-600">Motorista:</span> {rota.motorista.nome}</p>
          <p className="sm:col-span-2"><span className="font-medium text-gray-600">Veículo:</span> {rota.veiculo.modelo} - {rota.veiculo.placa}</p>
        </div>

        {rota.link_da_Rota_maps && (
          <button
            onClick={() => window.open(rota.link_da_Rota_maps, "_blank")}
            className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl shadow-sm transition"
          >
            🌍 Abrir no Maps
          </button>
        )}
      </section>

      {/* Entregas */}
      <section className="bg-white rounded-2xl shadow-md p-5 sm:p-6 border border-gray-100">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-700 mb-4">📬 Entregas</h2>
        <div className="space-y-5">
          {rota.entregas.map((entrega) => (
            <div
              key={entrega._id}
              className="border rounded-xl p-4 sm:p-5 shadow-sm hover:shadow-md transition bg-gray-50 border-t p-4 rounded-lg border-2 border-blue-200"
            >
              {/* Mostrar checkbox só se cargo for admin/gestor */}
              {(userCargo === "Supervisor de Logística") && (
                <div className="mt-4 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`chk-${entrega._id}`}
                    checked={showTransferir[entrega._id] || false}
                    onChange={(e) =>
                      setShowTransferir((prev) => ({
                        ...prev,
                        [entrega._id]: e.target.checked,
                      }))
                    }
                    className="w-4 h-4"
                  />
                  <label htmlFor={`chk-${entrega._id}`} className="text-sm font-medium text-gray-700">
                    Transferir esta entrega
                  </label>
                </div>
              )}

              {/* Transferir Entrega */}
              {showTransferir[entrega._id] && (
                <div className="mt-4">
                  <label className="block font-semibold mb-1">Transferir para outra rota:</label>
                  <div className="flex gap-2">
                    <select
                      className="border rounded px-2 py-1 flex-1"
                      onChange={(e) => {
                        const rotaSelecionada = e.target.value;
                        if (rotaSelecionada) handleTransferirEntrega(entrega._id, rotaSelecionada);
                      }}
                      defaultValue=""
                    >
                      <option value="">Selecione a rota</option>
                      {rotas
                        .filter((r) => r._id !== rota._id) // não mostra a mesma rota atual
                        .map((r) => (
                          <option key={r._id} value={r._id}>
                            {r.numero} - {r.motorista.nome}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              )}


              {/* Dados da entrega */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1 gap-x-6">
                <p><strong>Nome:</strong> {entrega.nome}</p>
                <p><strong>Nº NF:</strong> {entrega.numero_nf}</p>
                <p><strong>N° SG:</strong> {entrega.sequencia}</p>

                <p>
                  <strong>Contato:</strong>{" "}
                  {entrega.telefone ? (
                    <a
                      href={`tel:${entrega.telefone}`}
                      className="inline-flex items-center px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                    >
                      {/* Ícone de telefone */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 mr-2"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 5a2 2 0 012-2h3.28a2 2 0 011.94 1.55l.7 3.13a2 2 0 01-.45 1.92L8.91 12.91a16.06 16.06 0 006.18 6.18l3.31-2.17a2 2 0 011.91-.45l3.13.7A2 2 0 0121 18.72V22a2 2 0 01-2 2h-1C9.4 24 0 14.6 0 3V2a2 2 0 012-2h1z"
                        />
                      </svg>
                      {entrega.telefone}
                    </a>
                  ) : (
                    "-"
                  )}
                </p>

                <p><strong>Status:</strong> {entrega.status_entrega}</p>

                {(entrega.responsavelPorReceber?.nome ||
                  entrega.responsavelPorReceber?.telefone) && (
                    <div className="space-y-2">
                      <h2 className="text-xl font-semibold text-gray-800 mb-4">
                        Responsável Por Receber
                      </h2>

                      {entrega.responsavelPorReceber?.nome && (
                        <p>
                          <span className="font-semibold">Nome:</span>{" "}
                          {entrega.responsavelPorReceber.nome}
                        </p>
                      )}

                      {entrega.responsavelPorReceber?.telefone && (
                        <p>
                          <span className="font-semibold">Telefone:</span>{" "}
                          <a
                            href={`tel:${entrega.responsavelPorReceber.telefone}`}
                            className="inline-flex items-center px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 mr-2"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M3 5a2 2 0 012-2h3.28a2 2 0 011.94 1.55l.7 3.13a2 2 0 01-.45 1.92L8.91 12.91a16.06 16.06 0 006.18 6.18l3.31-2.17a2 2 0 011.91-.45l3.13.7A2 2 0 0121 18.72V22a2 2 0 01-2 2h-1C9.4 24 0 14.6 0 3V2a2 2 0 012-2h1z"
                              />
                            </svg>
                            {entrega.responsavelPorReceber.telefone}
                          </a>
                        </p>
                      )}
                    </div>
                  )}
              </div>


              {/* Dados da entrega endereço */}
              <div className="mt-3">
                <p className="font-medium text-gray-600">Endereço:</p>
                <p>{entrega.endereco_entrega.logradouro}, {entrega.endereco_entrega.bairro} - {entrega.endereco_entrega.numero}</p>
                <p>{entrega.endereco_entrega.descricaoCidade} - {entrega.endereco_entrega.estado}, {entrega.endereco_entrega.cep}</p>

              </div>




              {/* Nova Observação */}
              <div className="mt-4 border-t  p-4 rounded-lg border-2 border-green-200">
                <label className="block font-semibold mb-1">Adicionar Observação</label>
                <textarea
                  className="w-full border p-2 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-400 outline-none resize-none border-red-200"
                  value={observacoes[entrega._id] || ""}
                  onChange={(e) =>
                    setObservacoes((prev) => ({
                      ...prev,
                      [entrega._id]: e.target.value,
                    }))
                  }
                  rows={3}
                  placeholder="Digite sua observação..."
                ></textarea>
                <button
                  onClick={() => handleAddObservacao(entrega._id)}
                  className="mt-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg shadow-sm transition"
                >
                  Salvar
                </button>
              </div>
              {/* Anexos */}
              {Array.isArray(entrega.anexos) && entrega.anexos.length > 0 && (
                <div className="mt-4">
                  <p className="font-bold mb-1">📎 Anexos:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {entrega.anexos.map((anexo, index) => {
                      const isPDF = anexo.url?.endsWith(".pdf");
                      return (
                        <div
                          key={anexo.key || `${entrega._id}-${index}`}
                          className="relative border rounded-lg p-3 bg-white shadow-sm group"
                        >
                          <p className="font-semibold">{anexo.nome}</p>

                          {isPDF ? (
                            <a
                              href={anexo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 underline text-sm"
                            >
                              Visualizar PDF
                            </a>
                          ) : (
                            <a href={anexo.url} target="_blank" rel="noopener noreferrer">
                              <img
                                src={anexo.url}
                                alt={anexo.nome}
                                className="w-full h-32 object-cover rounded-lg mt-1 cursor-pointer"
                              />
                            </a>
                          )}

                          <button
                            onClick={() => handleRemoveFile(anexo.key || "", entrega._id)}
                            title="Remover Anexo"
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"
                          >
                            <IoTrashBinOutline />
                          </button>

                          {anexo.observacao && (
                            <p className="text-xs text-gray-600 mt-1">
                              Obs: {anexo.observacao}
                            </p>
                          )}
                          <p className="text-xs text-gray-400">
                            {anexo.usuario} —{" "}
                            {new Date(anexo.data).toLocaleString("pt-BR")}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}


              {/* Upload de anexo */}
              <div className="mt-4 border-t p-4 rounded-lg border-2 border-gray-300">
                <h4 className="font-semibold mb-2">➕ Novo Anexo</h4>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    className="border rounded px-2 py-1"
                    value={tipoAnexo}
                    onChange={(e) => setTipoAnexo(e.target.value)}
                  >
                    <option value="">Selecione</option>
                    <option value="comprovante_pagamento">Comprovante Pagamento</option>
                    <option value="canhotoAss">Canhoto Ass.</option>
                    <option value="outro">Outro</option>
                  </select>

                  <input
                    type="text"
                    placeholder="Observação"
                    className="border rounded px-2 py-1 flex-1"
                    value={observacao}
                    onChange={(e) => setObservacao(e.target.value)}
                  />

                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => {
                      if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
                    }}
                  />

                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg shadow-sm disabled:opacity-50"
                    disabled={!selectedFile || !tipoAnexo || isLoading}
                    onClick={() => handleUploadAnexo(entrega._id)}
                  >
                    {isLoading ? "Enviando..." : "Enviar"}
                  </button>
                </div>
              </div>
              {/* Observações */}
              {entrega.observacoes?.length > 0 && (
                <div className="mt-4">
                  <div
                    className="flex justify-between items-center cursor-pointer"
                    onClick={() => setShowObservacoes(!showObservacoes)}
                  >
                    <p className="font-bold">📝 Observações</p>
                    {showObservacoes ? <ChevronDown /> : <ChevronRight />}
                  </div>

                  {showObservacoes && (
                    <div className="mt-2 space-y-2">
                      {entrega.observacoes.map((o, idx) => (
                        <div key={idx} className="pl-3 border-l-2 border-gray-300 text-sm">
                          <p>{o.texto}</p>
                          <p className="text-gray-500 text-xs">— {o.usuario}, {formatDate(String(o.data))}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {/* Histórico */}
              {entrega.historico?.length > 0 && (
                <div className="mt-4">
                  <div
                    className="flex justify-between items-center cursor-pointer"
                    onClick={() => setShowHistorico(!showHistorico)}
                  >
                    <p className="font-bold">📜 Histórico</p>
                    {showHistorico ? <ChevronDown /> : <ChevronRight />}
                  </div>

                  {showHistorico && (
                    <div className="mt-2 space-y-2">
                      {entrega.historico.map((h, idx) => (
                        <div key={idx} className="pl-3 border-l-2 border-gray-300 text-sm">
                          <p>• {h.usuario} — {h.acao}</p>
                          <p className="text-gray-500 text-xs">{formatDate(String(h.data))}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Confirmar Entrega */}
              {entrega.status_entrega !== "entregue" && (
                <button
                  disabled={isLoading}
                  onClick={() => confirmarEntrega(entrega._id, rota._id)}
                  className="mt-4 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg shadow-sm disabled:opacity-50 transition"
                >
                  ✅ Confirmar Entrega
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );

}