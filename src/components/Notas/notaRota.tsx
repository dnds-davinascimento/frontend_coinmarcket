import React from "react";

interface IRota {
  numero: number;
  data: Date;
  status: string;
  motorista: { nome: string };
  veiculo: { modelo: string; placa: string };
  entregas: IEntrega[];
}

interface IEntrega {
  _id?: string;
  nome: string;
  status_entrega: string;
  endereco_entrega: {
    logradouro: string;
    numero: string;
    bairro: string;
    descricaoCidade: string;
    estado: string;
    cep: string;
  };
  historico?: {
    usuario: string;
    acao: string;
    data: string | Date;
  }[];
  consumidor_nome: string;
  consumidor_contato: string;
  consumidor_email?: string;
  telefone?: string;
  codigo_Cliente?: string;
  tipo_Operacao?: string;
  tipo_Selecionado?: string;
  numero_nf?: string;
  sequencia?: number;
}

type Props = {
  rota: IRota;
};

const formatDate = (data: string | Date) =>
  new Date(data).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const ResumoPedido: React.FC<Props> = ({ rota }) => {
  return (
    <div className="w-full max-w-[384px] mx-auto text-[11px] p-2 font-mono bg-white text-black">
      <h1 className="text-center font-bold text-sm mb-2 uppercase">Resumo da Rota</h1>

      <div className="mb-2">
        <p><strong>Nº Rota:</strong> {rota.numero}</p>
        <p><strong>Data:</strong> {formatDate(rota.data)}</p>
        <p><strong>Status:</strong> {rota.status}</p>
        <p><strong>Motorista:</strong> {rota.motorista.nome}</p>
        <p><strong>Veículo:</strong> {rota.veiculo.modelo} - {rota.veiculo.placa}</p>
      </div>

      <hr className="border-dashed border-gray-400 my-2" />

      {rota.entregas.map((entrega, index) => (
        <div key={index} className="mb-4 break-inside-avoid-page">
          <p className="font-bold">Entrega #{index + 1}</p>
          <p><strong>Cliente:</strong> {entrega.nome}</p>
          <p><strong>Contato:</strong> {entrega.telefone || entrega.consumidor_contato}</p>
          <p><strong>Email:</strong> {entrega.consumidor_email || "N/A"}</p>
          <p><strong>Status:</strong> {entrega.status_entrega}</p>
          <p><strong>NF:</strong> {entrega.numero_nf || "N/A"}</p>
          <p><strong>Sequência:</strong> {entrega.sequencia ?? "N/A"}</p>

          <div className="mt-1">
            <p><strong>Endereço:</strong></p>
            <p>CEP: {entrega.endereco_entrega.cep}</p>
            <p>{entrega.endereco_entrega.logradouro}, {entrega.endereco_entrega.numero}, {entrega.endereco_entrega.bairro}, {entrega.endereco_entrega.descricaoCidade} - {entrega.endereco_entrega.estado}</p>
            
          </div>

          {entrega.historico && entrega.historico.length > 0 && (
            <div className="mt-1">
              <p className="font-bold">Histórico:</p>
              {entrega.historico.map((h, idx) => (
                <div key={idx} className="ml-1">
                  <p>• {h.usuario} - {h.acao}</p>
                  <p className="text-gray-500 text-[10px]">{formatDate(h.data)}</p>
                </div>
              ))}
            </div>
          )}

  {/*         <div className="flex justify-between mt-4 text-center">
            <div className="w-1/2">
              <p className="border-t border-black pt-1 mt-2">Entregador</p>
            </div>
            <div className="w-1/2">
              <p className="border-t border-black pt-1 mt-2">Cliente</p>
            </div>
          </div> */}

          <hr className="border-dashed border-gray-400 my-3" />
        </div>
      ))}
    </div>
  );
};

export default ResumoPedido;
