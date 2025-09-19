"use client";
import { useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ModalCreateVeiculo: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();

  const [placa, setPlaca] = useState("");
  const [modelo, setModelo] = useState("");
  const [ano, setAno] = useState<number | "">("");
  const [cor, setCor] = useState("");
  const [status, setStatus] = useState<"disponivel" | "em_transporte" | "manutencao">("disponivel");
  const [nome, setNome] = useState("");
  const [capacidadePeso, setCapacidadePeso] = useState<number | "">("");
  const [capacidadeVolume, setCapacidadeVolume] = useState<number | "">("");

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const body = {
        placa,
        modelo,
        ano,
        cor,
        status,
        nome,
        capacidadePeso: Number(capacidadePeso),
        capacidadeVolume: Number(capacidadeVolume),
      };

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/veiculos`,
        body,
        { headers }
      );

      if (response.status === 201) {
        Swal.fire({
          icon: "success",
          title: "Veículo criado com sucesso!",
          timer: 1500,
          showConfirmButton: false,
        });
        // Resetar campos
        setPlaca(""); setModelo(""); setAno(""); setCor("");
        setStatus("disponivel"); setNome(""); setCapacidadePeso(""); setCapacidadeVolume("");
        onClose();
      }
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Erro ao criar veículo",
        text: error?.response?.data?.msg || "Erro desconhecido",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
     <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
  <h2 className="text-xl font-bold mb-4">Cadastrar Novo Veículo</h2>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div className="border border-gray-300 bg-gray-50 p-3 rounded-md">
      <label className="block text-sm font-medium mb-1">Placa</label>
      <input
        value={placa}
        onChange={(e) => setPlaca(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        type="text"
      />
    </div>

    <div className="border border-gray-300 bg-gray-50 p-3 rounded-md">
      <label className="block text-sm font-medium mb-1">Modelo</label>
      <input
        value={modelo}
        onChange={(e) => setModelo(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        type="text"
      />
    </div>

    <div className="border border-gray-300 bg-gray-50 p-3 rounded-md">
      <label className="block text-sm font-medium mb-1">Ano</label>
      <input
        value={ano}
        onChange={(e) => setAno(Number(e.target.value))}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        type="number"
      />
    </div>

    <div className="border border-gray-300 bg-gray-50 p-3 rounded-md">
      <label className="block text-sm font-medium mb-1">Cor</label>
      <input
        value={cor}
        onChange={(e) => setCor(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        type="text"
      />
    </div>

    <div className="border border-gray-300 bg-gray-50 p-3 rounded-md">
      <label className="block text-sm font-medium mb-1">Status</label>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value as any)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
      >
        <option value="disponivel">Disponível</option>
        <option value="em_transporte">Em Transporte</option>
        <option value="manutencao">Manutenção</option>
      </select>
    </div>

    <div className="border border-gray-300 bg-gray-50 p-3 rounded-md">
      <label className="block text-sm font-medium mb-1">Nome Interno</label>
      <input
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        type="text"
      />
    </div>

    <div className="border border-gray-300 bg-gray-50 p-3 rounded-md">
      <label className="block text-sm font-medium mb-1">Capacidade Peso (kg)</label>
      <input
        value={capacidadePeso}
        onChange={(e) => setCapacidadePeso(Number(e.target.value))}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        type="number"
      />
    </div>

    <div className="border border-gray-300 bg-gray-50 p-3 rounded-md">
      <label className="block text-sm font-medium mb-1">Capacidade Volume (m³)</label>
      <input
        value={capacidadeVolume}
        onChange={(e) => setCapacidadeVolume(Number(e.target.value))}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
        type="number"
      />
    </div>
  </div>

  <div className="flex gap-4 mt-6">
    <button
      onClick={onClose}
      className="w-full px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
    >
      Cancelar
    </button>
    <button
      onClick={handleSubmit}
      className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
    >
      Salvar Veículo
    </button>
  </div>
</div>
      <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
        >
          &times;
        </button>
    </div>
  );
};

export default ModalCreateVeiculo;
