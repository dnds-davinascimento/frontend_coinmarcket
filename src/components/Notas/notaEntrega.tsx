import Image from "next/image";
import React from "react";


interface IEntregaAnexo {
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

type Props = {
    entrega: IEntrega;
};

const formatDate = (data: string) =>
    new Date(data).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
const filiaisInfo: Record<string, { endereco: string; cidade: string; telefone: string }> = {
  "Croi SB": {
    endereco: "São Benedito, 15 - Ananindeua - PA",
    cidade: "Ananindeua - PA, CEP 67013-120",
    telefone: "(91) 3346-5555",
  },
  "Croi OB": {
    endereco: "Rua Oliveira Belo, 73 - Belém - PA",
    cidade: "Belém - PA",
    telefone: "(91) 3212-6045",
  },
  "Croi ICOARACÌ": {
    endereco: "Rodovia Augusto Montenegro, nº 8.000 - Loja 11 - Complexo Burger King",
    cidade: "Belém - PA",
    telefone: "(91) 3346-5220",
  },
  "Croi CT": {
    endereco: "Rua Senador Antônio Lemos, 684 - Centro",
    cidade: "Castanhal - PA",
    telefone: "(91) 98868-0275",
  },
};
const ResumoPedido: React.FC<Props> = ({ entrega }) => {
    const {
        vendedor,
        endereco_entrega,
        codigo_Cliente,
        consumidor_nome,
        consumidor_email,
        consumidor_contato,
        numero_nf,
        tipo_Operacao,
        tipo_Selecionado,
        status_entrega,
        createdAt,
        historico,
        sequencia,
        observacoes,
        levarMaquina,
        parcelas,
        responsavelPorReceber
    } = entrega;

    return (
        <div className="relative bg-white text-black font-sans text-sm p-6 mt-10 max-w-[650px] mx-auto border border-gray-200 shadow-lg rounded-xl overflow-hidden">

            {/* Marca d’água */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                <img
                    src="/images/logo/logo.png"
                    alt="Marca d'água"
                    className="w-[60%] opacity-40"
                    style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        objectFit: 'contain',
                        zIndex: 1,

                    }}
                />
            </div>

            {/* Conteúdo principal */}
            <div className="relative z-10 space-y-5">
                <h1 className="text-center text-2xl font-bold uppercase tracking-wide text-gray-800 border-b pb-2">
                    Nota de Entrega
                </h1>

                {/* Dados empresa e cliente */}
                <div className="grid grid-cols-2 gap-4">
                {/* Empresa */}
                <div className="space-y-1">
                <h2 className="font-semibold text-gray-700 border-b border-gray-200 pb-1">Empresa</h2>
                <p className="font-bold">Croi Computadores LTDA</p>
                {filiaisInfo[entrega.filial || "Croi SB"] ? (
                    <>
                    <p>{filiaisInfo[entrega.filial || "Croi SB"].endereco}</p>
                    <p>{filiaisInfo[entrega.filial || "Croi SB"].cidade}</p>
                    <p>Telefone: {filiaisInfo[entrega.filial || "Croi SB"].telefone}</p>
                    </>
                ) : (
                    <>
                    <p>Rua São Benedito, 15, Atalaia</p>
                    <p>Ananindeua - PA, CEP 67013-120</p>
                    <p>Telefone: (91) 3245-8636</p>
                    </>
                )}
                </div>

                    {/* Cliente */}
                    <div className="space-y-2">
                        <div>
                            <h2 className="font-semibold text-gray-700 border-b border-gray-200 pb-1">Cliente</h2>
                            <p><strong>Cód.:</strong> {codigo_Cliente}</p>
                            <p><strong>Nome:</strong> {consumidor_nome}</p>
                            <p><strong>Contato:</strong> {consumidor_contato}</p>
                            <p><strong>Email:</strong> {consumidor_email || "N/A"}</p>
                        </div>

                        {(entrega.responsavelPorReceber?.nome || entrega.responsavelPorReceber?.telefone) && (
                            <div>
                                <h2 className="font-semibold text-gray-700 border-b border-gray-200 pb-1">Responsável por Receber</h2>
                                {entrega.responsavelPorReceber?.nome && (
                                    <p><strong>Nome:</strong> {entrega.responsavelPorReceber.nome}</p>
                                )}
                                {entrega.responsavelPorReceber?.telefone && (
                                    <p><strong>Telefone:</strong> {entrega.responsavelPorReceber.telefone}</p>
                                )}
                            </div>
                        )}

                    </div>
                </div>

                {/* Endereço */}
                <div>
                    <h2 className="font-semibold text-gray-700 border-b border-gray-200 pb-1">Endereço de Entrega</h2>
                    <p>{endereco_entrega.logradouro}, {endereco_entrega.numero}, {endereco_entrega.bairro}</p>
                    <p>{endereco_entrega.descricaoCidade} - {endereco_entrega.estado}, CEP {endereco_entrega.cep}</p>
                </div>

                {/* Dados da NF */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <p><strong>Tipo Selecionado:</strong> {tipo_Selecionado}</p>
                        <p><strong>Filial:</strong> {entrega.filial || 'N/A'}</p>
                        <p><strong>Nº NF:</strong> {numero_nf}</p>
                        <p><strong>Sequência:</strong> {sequencia}</p>
                        <p><strong>Operação:</strong> {tipo_Operacao}</p>
                        {typeof levarMaquina !== 'undefined' && (
                            <p><strong>Levar Máquina:</strong> {levarMaquina ? 'Sim' : 'Não'}</p>
                        )}
                        {typeof parcelas !== 'undefined' && (
                            <p><strong>Parcelas:</strong> {parcelas}</p>
                        )}
                    </div>
                    <div className="space-y-1">
                        <p><strong>Vendedor:</strong> {vendedor.nome}</p>
                        <p><strong>Data:</strong> {formatDate(createdAt.toString())}</p>
                        <p><strong>Status:</strong> <span className="capitalize">{status_entrega}</span></p>
                        <p><strong>Pagamento:</strong> {tipo_Selecionado}</p>
                    </div>
                </div>

                {/* Observações */}
                {observacoes && observacoes.length > 0 && (
                    <div>
                        <h2 className="font-semibold text-gray-700 border-b border-gray-200 pb-1">Observações</h2>
                        <ul className="border border-gray-200 rounded-md overflow-hidden divide-y divide-gray-100 bg-gray-50">
                            {observacoes.map((obs) => (
                                <li key={obs._id} className="px-3 py-2">
                                    <p className="whitespace-pre-wrap">{obs.texto}</p>
                                    <p className="text-gray-500 text-[11px] mt-1">
                                        Adicionado por <strong>{obs.usuario}</strong> em{" "}
                                        {new Date(obs.data).toLocaleString("pt-BR")}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Assinaturas */}
                <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-300">
                    <div className="text-center">
                        <div className="border-t border-black mt-6 pt-1">Ass. Entregador</div>
                    </div>
                    <div className="text-center">
                        <div className="border-t border-black mt-6 pt-1">Ass. Cliente</div>
                    </div>
                </div>
            </div>
        </div>



    );
};

export default ResumoPedido;
