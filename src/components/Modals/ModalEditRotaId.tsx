"use client";
import { useState, useEffect, useCallback } from "react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import Swal from "sweetalert2";
import axios from "axios";



// Import the Rota type from its definition file
import type { Rota ,Motorista,Veiculo,Entrega} from "@/types/rotas"; // Adjust the path as needed


interface ModalEditRotaProps {
  isOpen: boolean;
  onClose: () => void;
  rota: Rota | null; // adiciona aqui
  onSave?: () => void;
}


export default function ModalEditRota({
  isOpen,
  onClose,
  rota,
  onSave
}: ModalEditRotaProps) {
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();

  const [motoristas, setMotoristas] = useState<Motorista[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [form, setForm] = useState({
    motorista: "",
    veiculo: "",
    data: "",
    link: "",
  });
  
  const [entregas, setEntregas] = useState<Entrega[]>([]);

  // Carrega dados iniciais
  useEffect(() => {
if (rota) {
const date = new Date(rota.data);
const yyyy = date.getUTCFullYear();
const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
const dd = String(date.getUTCDate()).padStart(2, "0");
setForm({
  motorista: rota.motorista.id,
  veiculo: rota.veiculo.id,
  data: `${yyyy}-${mm}-${dd}`, // agora pega a data correta
  link: rota.link_da_Rota_maps || "",
});

    setEntregas(rota.entregas.map((entrega, index) => ({
        ...entrega,
        sequencia: index + 1, // Adiciona a propriedade sequencia
    })));
}

  }, [rota]);

  // Drag and drop handler
  const onDragEnd = (result: any) => {
    const { source, destination } = result;
    if (!destination) return;

    const updated = [...entregas];
    const [removed] = updated.splice(source.index, 1);
    updated.splice(destination.index, 0, removed);

    setEntregas(updated);
  };

  // Buscar motoristas
  const fetchMotoristas = useCallback(async () => {
    try {
      const { data } = await axios.get<Motorista[]>(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getMotoristas`,
        { headers, withCredentials: true }
      );
      setMotoristas(data);
    } catch {
      Swal.fire("Erro", "Erro ao carregar motoristas", "error");
    }
  }, [headers]);

  // Buscar veículos
  const fetchVeiculos = useCallback(async () => {
    try {
      const { data } = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/veiculos`,
        { headers, withCredentials: true }
      );
      setVeiculos(data);
    } catch {
      Swal.fire("Erro", "Erro ao carregar veículos", "error");
    }
  }, [headers]);

  useEffect(() => {
    if (isOpen) {
      fetchMotoristas();
      fetchVeiculos();
    }
  }, [isOpen, fetchMotoristas, fetchVeiculos]);

  const handleSave = async () => {
    if (!rota) return;
    setLoading(true);
    try {
      await axios.put(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/editarRota/${rota._id}`,
        {
          motorista: {
            id: form.motorista,
            nome: motoristas.find((m) => m._id === form.motorista)?.name || "",
          },
          veiculo: {
            id: form.veiculo,
            nome: veiculos.find((v) => v._id === form.veiculo)?.nome || "",
            placa: veiculos.find((v) => v._id === form.veiculo)?.placa || "",
            modelo: veiculos.find((v) => v._id === form.veiculo)?.modelo || "",
            cor: veiculos.find((v) => v._id === form.veiculo)?.cor || "",
            ano: veiculos.find((v) => v._id === form.veiculo)?.ano || 0,


          },
          data: form.data,
          link_da_Rota_maps: form.link,
          entregas: entregas.map((e, index) => ({
            ...e,
            sequencia: index + 1,
          })),
        },
        { headers, withCredentials: true }
      );

      Swal.fire("Sucesso", "Rota atualizada com sucesso!", "success");
      
      onClose();
        if (onSave) {
            onSave(); // Chama a função de callback se fornecida
        }
    } catch (err: any) {
        
      Swal.fire("Erro", err.response?.data?.msg || "Erro ao salvar", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !rota) return null;
const formatForInput = (dateString: string) => {
  if (!dateString) return "";
  return dateString.split("T")[0]; // pega só YYYY-MM-DD
};
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center overflow-y-auto">
      <div className="bg-white p-6 rounded-xl w-[600px] shadow-lg">
        <h2 className="text-xl font-bold mb-4">Editar Rota #{rota.numero}</h2>

        {/* Formulário */}
        <label className="block mb-2">
          Motorista
          <select
            className="w-full border p-2 rounded"
            value={form.motorista}
            onChange={(e) => setForm({ ...form, motorista: e.target.value })}
          >
            <option value="">Selecione</option>
            {motoristas.map((m) => (
              <option key={m._id} value={m._id}>
                {m.name} ({m.email})
              </option>
            ))}
          </select>
        </label>

        <label className="block mb-2">
          Veículo
          <select
            className="w-full border p-2 rounded"
            value={form.veiculo}
            onChange={(e) => setForm({ ...form, veiculo: e.target.value })}
          >
            <option value="">Selecione</option>
            {veiculos.map((v) => (
              <option key={v._id} value={v._id}>
                {v.nome} - {v.placa} ({v.modelo})
              </option>
            ))}
          </select>
        </label>

      <input
    type="date"
    className="w-full border p-2 rounded"
    value={formatForInput(form.data)}
    onChange={(e) => setForm({ ...form, data: e.target.value })}
  />

        <label className="block mb-2">
          Link Maps
          <input
            type="text"
            className="w-full border p-2 rounded"
            value={form.link}
            onChange={(e) => setForm({ ...form, link: e.target.value })}
          />
        </label>

        {/* Entregas com drag & drop */}
        <h3 className="font-semibold mt-4 mb-2">Entregas</h3>
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="entregas">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps}>
                {entregas.map((entrega, index) => (
                  <Draggable
                    key={entrega._id}
                    draggableId={entrega._id}
                    index={index}
                  >
                    {(provided) => (
                      <div
                        className="bg-gray-100 p-2 rounded mb-2 shadow-sm"
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                      >
                        <p className="font-bold">
                          {index + 1}. {entrega.nome}
                        </p>
                        <p className="text-sm text-gray-600">
                          {entrega.endereco_entrega.logradouro},{" "}
                          {entrega.endereco_entrega.numero} -{" "}
                          {entrega.endereco_entrega.bairro}
                        </p>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

        {/* Botões */}
        <div className="flex justify-end mt-4 space-x-2">
          <button
            className="px-4 py-2 rounded bg-gray-400 text-white"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            className="px-4 py-2 rounded bg-green-600 text-white"
            onClick={handleSave}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
