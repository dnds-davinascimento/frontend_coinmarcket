"use client";
import { useState, useEffect, useCallback } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { MdDelete } from "react-icons/md";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import ModalCreatVeiculo from "../Modals/ModalCreatVeiculo";
import Swal from "sweetalert2";
import axios from "axios";
type Entrega = {
  id: string;
  cliente: string;
  dataEntrega: string;
  status: string;
  sequencia?: number;
  numero_nf?: string;
  consumidor_nome?: string;
  status_entrega?: 'pendente' | 'em_transporte' | 'entregue' | 'devolvido' | 'cancelada';
  data_entrega?: string;
  createdAt?: string;
  _id?: string;
  endereco_entrega
  ?: {
    logradouro: string;
    numero: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
  observacao?: string;
  telefone?: string;
  email?: string;
  responsavelPorReceber: {
    nome: string;
    telefone: string;
  };

};
interface Motorista {
  email: string;
  name: string;
  _id: string;
}

type Rota = {
  numero: string;
  motorista: {
    nome: string;
    id: string;
  }
  veiculo: {
    id: string;
    nome: string;
    placa: string;
    modelo: string;
    cor: string;
    ano: number;
  };
  link_da_Rota_maps?: string;
  data: Date;
  entregas: {
    id: string;
    sequencia: number;
    consumidor_nome: string;
    numero_nf: string;
    _id: string;
    data_entrega?: string;
    createdAt: string;
    observacao?: string;
    consumidor_contato?: string;
    email?: string;

    status_entrega: 'pendente' | 'em_transporte' | 'entregue' | 'devolvido' | 'cancelada';
    link_da_localizacao?: string;
    endereco_entrega: {
      logradouro: string;
      numero: string;
      bairro: string;
      descricaoCidade: string;
      estado: string;
      cep: string;
    };
      responsavelPorReceber: {
    nome: string;
    telefone: string;
  };
  }[];
  status: 'pendente' | 'em_transporte' | 'concluida' | 'cancelada';
  createdAt: Date;
  updatedAt: Date;
};
export interface Veiculo {
  _id: string;
  placa: string;
  modelo: string;
  ano: number;
  cor: string;
  status: string; // "disponivel", "em_transporte", "manutencao"
  nome: string;
  capacidadePeso: number; // em kg
  capacidadeVolume: number; // em m³
  createdAt: Date;
  updatedAt: Date;
}

interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}

export default function RouteManager() {
  const { setLoading } = useLoading();
  const { headers } = useAuthHeaders();
  const [entregasPendentes, setEntregasPendentes] = useState<Entrega[]>([]);
  const [rotas, setRotas] = useState<Record<string, Rota>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [novaRota, setNovaRota] = useState({ motorista: "", veiculo: "", data: "" });
  const [linkDaRota, setLinkDaRota] = useState("");
  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [showModalCreateVeiculo, setShowModalCreateVeiculo] = useState(false);
  const openModalCreateVeiculo = () => setShowModalCreateVeiculo(true);
  const [showForm, setShowForm] = useState(false);
  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }
  /* função para criar as rotas */
  const handleCreateRota = () => {
    if (!novaRota.motorista || !novaRota.veiculo || !novaRota.data) {
      alert("Por favor, preencha todos os campos.");
      return;
    }
    const rotaId = `rota-${Object.keys(rotas).length + 1}`;
    const newRota: Rota = {
      numero: rotaId,
      motorista: {
        nome: novaRota.motorista,
        id: motoristas.find(m => m.name === novaRota.motorista)?._id || "",
      },
      veiculo: {
        id: novaRota.veiculo,
        nome: veiculos.find(v => v._id === novaRota.veiculo)?.nome || "",
        placa: veiculos.find(v => v._id === novaRota.veiculo)?.placa || "",
        modelo: veiculos.find(v => v._id === novaRota.veiculo)?.modelo || "",
        cor: veiculos.find(v => v._id === novaRota.veiculo)?.cor || "",
        ano: veiculos.find(v => v._id === novaRota.veiculo)?.ano || 0,
      },

      link_da_Rota_maps: "",
      data: new Date(novaRota.data),
      entregas: [],
      status: "pendente",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setRotas((prev) => ({ ...prev, [rotaId]: newRota }));
    setNovaRota({ motorista: "", veiculo: "", data: "" });
    setShowForm(false);
  };
  /* função para deletar uma rota */
  const handleDeleteRota = (rotaId: string) => {
    setRotas((prev) => {
      const newRotas = { ...prev };
      delete newRotas[rotaId];
      return newRotas;
    });
  }
  const onDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) return;

    const newEntregas = [...entregasPendentes];
    const newRotas = { ...rotas };

    let moved;

    if (source.droppableId === "entregas") {
      moved = newEntregas.splice(source.index, 1)[0];
    } else {
      moved = newRotas[source.droppableId].entregas.splice(source.index, 1)[0];
    }

    if (destination.droppableId === "entregas") {
      newEntregas.splice(destination.index, 0, moved);
    } else {
      newRotas[destination.droppableId].entregas.splice(destination.index, 0, moved);
    }

    setEntregasPendentes(newEntregas);
    setRotas(newRotas);
  };
  /* função para pegar os usuarios que tem o cargo de mororistas */

  const fetchMotoristas = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get<Motorista[]>(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getMotoristas`, { headers, withCredentials: true });
      setMotoristas(response.data);
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        text: error.response?.data?.msg || "Erro ao carregar pedidos",
      });
    } finally {
      setLoading(false);
    }
  }, [headers, setLoading]);
  const fetchEntregasPendentes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get<Entrega[]>(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getEntregasPendentes`, { headers, withCredentials: true });
      setEntregasPendentes(response.data);
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        text: error.response?.data?.msg || "Erro ao carregar pedidos",
      });
    } finally {
      setLoading(false);
    }
  }, [headers, setLoading]);
  const fetchveiculos = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get<Veiculo[]>(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/veiculos`, { headers, withCredentials: true });
      setVeiculos(response.data);
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        text: error.response?.data?.msg || "Erro ao carregar pedidos",
      });
    } finally {
      setLoading(false);
    }
  }, [headers, setLoading]);

  useEffect(() => {
    if (headers) fetchMotoristas();
    if (headers) fetchEntregasPendentes();
    if (headers) fetchveiculos();
  }, [headers, fetchMotoristas]);


  /* função para adicionar o link da rota na rota certa  */
  const handleAddLinkToRota = (rotaId: string, link: string) => {
    setRotas((prev) => ({
      ...prev,
      [rotaId]: {
        ...prev[rotaId],
        link_da_Rota_maps: link,
      },
    }));
  };

  /* função para adicionar o link do maps na entrega da rota certa  */
  const handleAddLinkToEntrega = (rotaId: string, entregaId: string, link: string) => {
    setRotas((prev) => {
      const rota = prev[rotaId];
      const entregas = rota.entregas.map((entrega) =>
        entrega._id === entregaId ? { ...entrega, link_da_localizacao: link } : entrega
      );
      return {
        ...prev,
        [rotaId]: { ...rota, entregas },
      };
    });
  };

  /* função para salvar rota no banco */


  const saveRotaToDatabase = async (rota: Rota) => {
    if (isSaving) return; // bloqueia clique duplo
    setIsSaving(true);

    const postrota = {
      motorista: {
        nome: rota.motorista.nome,
        id: rota.motorista.id
      },
      data: rota.data,
      link_da_Rota_maps: rota.link_da_Rota_maps || '',
      entregas: rota.entregas.map((entrega, index) => ({
        _id: entrega._id,
        nome: entrega.consumidor_nome,
        numero_nf: entrega.numero_nf || '',
        orden_de_entrega: index + 1,
        descricao: entrega.numero_nf,
        email: entrega.email || '',
        telefone: entrega.consumidor_contato || '',
        sequencia: entrega.sequencia,
        status_entrega: entrega.status_entrega || 'pendente',
        link_da_localizacao: entrega.link_da_localizacao,
        endereco_entrega: {
          ...entrega.endereco_entrega
        },
        responsavelPorReceber: {
          nome: entrega.responsavelPorReceber?.nome || '',
          telefone: entrega.responsavelPorReceber?.telefone || '',
        }

      })),
      veiculo: {
        id: rota.veiculo.id,
        nome: rota.veiculo.nome,
        placa: rota.veiculo.placa,
        modelo: rota.veiculo.modelo,
        cor: rota.veiculo.cor,
        ano: rota.veiculo.ano
      },
      status: 'pendente'
    };

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/criarRota`,
        postrota,
        { headers, withCredentials: true }
      );

      Swal.fire({
        icon: "success",
        text: "Rota salva com sucesso!",
        customClass: {
          confirmButton: "bg-green-500 text-white",
          cancelButton: "bg-gray-500 text-white",
        },
      });

      // limpar estados
      setRotas((prev) => {
        const newRotas = { ...prev };
        Object.keys(newRotas).forEach((key) => {
          if (newRotas[key] === rota) {
            delete newRotas[key];
          }
        });
        return newRotas;
      });

      fetchEntregasPendentes();

    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro desconhecido",
        });
      }
    } finally {
      setIsSaving(false); // libera o botão de novo
    }
  };
  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex w-full h-screen p-4 space-x-4">
          {/* Lista de Entregas */}
          <Droppable droppableId="entregas">
            {(provided) => (
              <div className="w-1/3 bg-black text-white p-4 rounded-lg" ref={provided.innerRef} {...provided.droppableProps}>
                <h2 className="text-xl font-bold mb-4">Entregas</h2>


                {entregasPendentes?.map((entrega, index) => (
                  <Draggable draggableId={entrega._id} index={index} key={entrega._id}>
                    {(provided) => (
                      <div
                        className="bg-gray-800 p-2 mb-2 rounded shadow"
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                      >
                        <p>{entrega.consumidor_nome}</p>
                        {/* endereço */}
                        <p className="text-sm text-gray-400">Cep:{entrega.endereco_entrega?.cep},{entrega.endereco_entrega?.logradouro}, {entrega.endereco_entrega?.numero} - {entrega.endereco_entrega?.bairro}, {entrega.endereco_entrega?.cidade} - {entrega.endereco_entrega?.estado}</p>
                        <p className="text-sm text-gray-400">{entrega.createdAt ? new Date(entrega.createdAt).toLocaleDateString("pt-BR") : ""}</p>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          {/* Área das Rotas */}
          <div className="w-2/3 flex flex-col space-y-4">
            <div className="flex justify-between items-center mb-4">
              {showForm ? (
                <button
                  className="bg-red-500 text-white py-2 px-4 rounded"
                  onClick={() => setShowForm(false)}
                >
                  Cancelar
                </button>
              ) : (
                <button
                  className="bg-green-500 text-white py-2 px-4 rounded"
                  onClick={() => setShowForm(true)}
                >
                  Criar Rota
                </button>
              )
              }
              <button
                className="mb-4 bg-blue-500 text-white py-2 px-4 rounded"
                onClick={openModalCreateVeiculo}
              >
                Cadastrar Veículo
              </button>
            </div>

            {/* Formulário */}
            {showForm && (
              <div className="bg-white p-4 rounded shadow space-y-2">
                {/* SELEC PARA DEFINIR O MOTORISTA */}
                <select
                  className="w-full border p-2 rounded"
                  value={novaRota.motorista}
                  onChange={(e) => setNovaRota({ ...novaRota, motorista: e.target.value })}
                >
                  <option value="">Selecione o Motorista</option>
                  {motoristas.map((motorista) => (
                    <option key={motorista._id} value={motorista.name}>
                      {motorista.name} ({motorista.email})
                    </option>
                  ))}
                </select>
                {/* SELEC PARA DEFINIR O VEÍCULO */}
                <select
                  className="w-full border p-2 rounded"
                  value={novaRota.veiculo}
                  onChange={(e) => setNovaRota({ ...novaRota, veiculo: e.target.value })}
                >
                  <option value="">Selecione o Veículo</option>
                  {veiculos.map((veiculo) => (
                    <option key={veiculo._id} value={veiculo._id}>
                      {veiculo.placa} - {veiculo.modelo} ({veiculo.ano})
                    </option>
                  ))}
                </select>
                <input
                  className="w-full border p-2 rounded"
                  type="date"
                  value={novaRota.data}
                  onChange={(e) => setNovaRota({ ...novaRota, data: e.target.value })}
                />
                <button
                  className="bg-green-500 text-white py-2 px-4 rounded"
                  onClick={handleCreateRota}
                >
                  Salvar Rota
                </button>
              </div>
            )}
            {/* Renderizar as rotas criadas */}
            {Object.entries(rotas).map(([rotaKey, rota]) => (
              <Droppable droppableId={rotaKey} key={rotaKey}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="bg-green-200 p-4 rounded-lg min-h-[150px]"
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-bold">{rotaKey.toUpperCase()}</h3>
                      <button
                        className={`text-blue-500 hover:text-blue-700 ${isSaving ? "opacity-50 cursor-not-allowed" : ""}`}
                        onClick={() => saveRotaToDatabase(rota)}
                        disabled={isSaving}
                      >
                        {isSaving ? "Salvando..." : "Salvar Rota"}
                      </button>

                      <button
                        className="text-red-500 hover:text-red-700"
                        onClick={() => handleDeleteRota(rotaKey)}
                      >
                        <MdDelete size={20} />
                      </button>
                    </div>
                    <div className="space-y-1 text-sm text-gray-700 dark:text-gray-300 mb-2">
                      <p><strong>Motorista:</strong> {rota.motorista.nome} )</p>
                      <p><strong>Veículo:</strong> {rota.veiculo.nome} ({rota.veiculo.placa})</p>
                      <p><strong>Data:</strong> {rota.data ? new Date(rota.data).toLocaleDateString() : '—'}</p>
                      {/* imput para colocar o link da rota */}
                      <input
                        type="text"
                        className="border border-gray-300 p-2 rounded w-full"
                        value={rota.link_da_Rota_maps || ""}
                        onChange={(e) => handleAddLinkToRota(rotaKey, e.target.value)}
                        placeholder="Link da Rota no Maps"
                      />
                    </div>

                    {rota.entregas?.map((entrega, index) => (
                      <Draggable draggableId={entrega._id} index={index} key={entrega._id}>
                        {(provided) => (
                          <div
                            className="bg-white p-2 mb-2 rounded shadow"
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                          >
                            {/* mostra a ordem da entrega na rora sempre comesando do numero 1 */}

                            <p className="font-bold">Nº {index + 1}</p>

                            {/* nome do consumidor */}
                            <p>{entrega.consumidor_nome}</p>
                            {/* endereço */}
                            <p className="text-sm text-gray-400">Cep:{entrega.endereco_entrega?.cep},{entrega.endereco_entrega?.logradouro}, {entrega.endereco_entrega?.numero} - {entrega.endereco_entrega?.bairro},  - {entrega.endereco_entrega?.estado}</p>
                            <p className="text-sm text-gray-400">{entrega.createdAt ? new Date(entrega.createdAt).toLocaleDateString("pt-BR") : ""}</p>
                            {/* imput para colocar o link da entrega */}
                            <input
                              type="text"
                              className="border border-gray-300 p-2 rounded w-full"
                              value={entrega.link_da_localizacao || ""}
                              onChange={(e) => handleAddLinkToEntrega(rotaKey, entrega._id, e.target.value)}
                              placeholder="Link da Entrega no Maps"
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            ))}

          </div>
        </div>
      </DragDropContext>
      {showModalCreateVeiculo && (
        <ModalCreatVeiculo
          isOpen={showModalCreateVeiculo}
          onClose={() => setShowModalCreateVeiculo(false)}
        />
      )}
    </>
  );
}
