// components/ResumoPedido.tsx
import Image from 'next/image';
import React from 'react'

type Endereco = {
    logradouro: string;
    numero: string;
    bairro: string;
    descricaoCidade: string;
    estado: string;
    cep: string;
};

type Produto = {
    nome: string;
    quantidade: number;
    preco_de_venda: number;
    precoTotal: number;
};

type Pagamento = {
    metodo: string;
    status: string;
    valor: number;
};

type Cliente = {
    nome: string;
    cpf: string;
    email: string;
    contato: string;
    endereco: Endereco[];
};

type Loja = {
    razao_social: string;
    cnpj: string;
    endereco: Endereco[];
};

type Ordem = {
    _id: string;
    createdAt: string;
    status_venda: string;
    valorTotal: number;
    consumidor: Cliente;
    emitente: Loja;
    produtos: Produto[];
    formasPagamento: Pagamento[];
};

type Props = {
    order: Ordem;
};

const formatarValor = (valor: number) =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const formatDate = (data: string) =>
    new Date(data).toLocaleDateString("pt-BR");

const formatStatus = (status: string) => {
    const map = {
        "em análise": "Em Análise",
        "aprovado_para_pagamento": "Aprovado para Pagamento",
        "aguardando_pagamento": "Aguardando Pagamento",
        "pagamento_em_análise": "Pagamento em Análise",
        "pagamento_aprovado": "Pagamento Aprovado",
        "pedido_separado": "Pedido Separado",
        "pedido_entregue": "Pedido Entregue",
        "recebido_pelo_cliente": "Recebido pelo Cliente",
        "cancelado": "Cancelado"
    };
    return map[status] || status;
};

const ResumoPedido: React.FC<Props> = ({ order }: Props) => {
    const totalPago = order.formasPagamento
        .filter(p => p.status === "aprovado")
        .reduce((acc, curr) => acc + curr.valor, 0);

    const totalAdicionado = order.formasPagamento
        .reduce((acc, curr) => acc + curr.valor, 0);

    const totalRestante = order.valorTotal - totalAdicionado;
    const tudoPago = totalPago >= order.valorTotal;

    return (
        <div className="bg-white rounded-lg shadow p-6">


            {/* Cliente e Loja */}
            <div className="flex  md:flex-row gap-4 mb-8">
                {/* Loja */}
                <div className="flex-1 border p-4 rounded-lg">
                    {/* Logo */}
                    <div className="flex justify-center mb-4">
                        <Image
                            src="/images/logo/logo.png" // Caminho relativo à /public
                            alt="Logo da Loja"
                            width={120} // define o tamanho
                            height={60} // ajusta proporcional ao design
                            className="object-contain"
                        />
                    </div>
                    <p><span className="font-semibold">Razão Social:</span> {order.emitente.razao_social}</p>
                    <p><span className="font-semibold">CNPJ:</span> {order.emitente.cnpj}</p>

                    <h4 className="font-bold mt-4 mb-2">Endereço da Loja</h4>
                    {order.emitente.endereco.map((endereco, i) => (
                        <div key={i}>
                            <p>{endereco.logradouro}, {endereco.numero}</p>
                            <p>{endereco.bairro} - {endereco.descricaoCidade}/{endereco.estado}</p>
                            <p>CEP: {endereco.cep}</p>
                        </div>
                    ))}
                </div>


                {/* Cliente */}
                <div className="flex-1 border p-4 rounded-lg">
                    <h3 className="font-bold text-lg mb-3">Informações do Cliente</h3>
                    <p><strong>Nome:</strong> {order.consumidor.nome}</p>
                    <p><strong>CPF:</strong> {order.consumidor.cpf}</p>
                    <p><strong>Email:</strong> {order.consumidor.email}</p>
                    <p><strong>Telefone:</strong> {order.consumidor.contato}</p>
                    <h4 className="font-bold mt-4 mb-2">Endereço de Entrega</h4>
                    {order.consumidor.endereco.map((endereco, i) => (
                        <div key={i}>
                            <p>{endereco.logradouro}, {endereco.numero}</p>
                            <p>{endereco.bairro} - {endereco.descricaoCidade}/{endereco.estado}</p>
                            <p>CEP: {endereco.cep}</p>
                        </div>
                    ))}
                </div>
            </div>
            {/* Cabeçalho */}
            <div className="border-b pb-4 mb-6">
                <h2 className="text-xl font-bold">
                    Detalhes do Pedido #{order._id.slice(-8).toUpperCase()}
                </h2>
                <div className="flex flex-wrap justify-between mt-4">
                    <div>
                        <p className="font-semibold">Data do Pedido:</p>
                        <p>{formatDate(order.createdAt)}</p>
                    </div>
                    <div>
                        <p className="font-semibold">Status:</p>
                        <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order.status_venda === "em análise"
                                ? "bg-yellow-100 text-yellow-800"
                                : order.status_venda === "aprovado_para_pagamento"
                                    ? "bg-blue-100 text-blue-800"
                                    : order.status_venda === "aguardando_pagamento"
                                        ? "bg-orange-100 text-orange-800"
                                        : order.status_venda === "pagamento_em_análise"
                                            ? "bg-purple-100 text-purple-800"
                                            : order.status_venda === "pagamento_aprovado"
                                                ? "bg-green-100 text-green-800"
                                                : order.status_venda === "pedido_separado"
                                                    ? "bg-indigo-100 text-indigo-800"
                                                    : order.status_venda === "pedido_entregue"
                                                        ? "bg-teal-100 text-teal-800"
                                                        : order.status_venda === "recebido_pelo_cliente"
                                                            ? "bg-green-200 text-green-900"
                                                            : "bg-gray-100 text-gray-800"
                                }`}
                        >
                            {formatStatus(order.status_venda)}
                        </span>
                    </div>
                    <div>
                        <p className="font-semibold">Total:</p>
                        <p className="text-lg font-bold">{formatarValor(order.valorTotal)}</p>
                    </div>
                </div>
            </div>


            {/* Produtos */}
            <div className="mb-8">
                <h3 className="font-bold text-lg mb-4">Produtos</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white">
                        <thead>
                            <tr className="bg-gray-50">
                                <th className="py-3 px-4 text-left">Produto</th>
                                <th className="py-3 px-4 text-center">Quantidade</th>
                                <th className="py-3 px-4 text-right">Preço Unitário</th>
                                <th className="py-3 px-4 text-right">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {order.produtos.map((p, i) => (
                                <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                                    <td className="py-3 px-4">{p.nome}</td>
                                    <td className="py-3 px-4 text-center">{p.quantidade}</td>
                                    <td className="py-3 px-4 text-right">{formatarValor(p.preco_de_venda)}</td>
                                    <td className="py-3 px-4 text-right">{formatarValor(p.precoTotal)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="bg-gray-100 font-bold">
                                <td className="py-3 px-4" colSpan={3}>Total</td>
                                <td className="py-3 px-4 text-right">{formatarValor(order.valorTotal)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* Pagamentos */}
            {order.status_venda !== "em análise" && order.status_venda !== "cancelado" && (
                <div className="mb-8">
                    <h3 className="font-bold text-lg mb-4">Formas de Pagamento</h3>
                    {/*                {totalAdicionado > totalPago && (
                        <div className="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded">
                            Pagamento de <strong>{formatarValor(totalAdicionado - totalPago)}</strong> em análise.
                        </div>
                    )}
                    {tudoPago && (
                        <div className="mb-4 p-3 bg-green-100 text-green-800 rounded">
                            Todos os pagamentos foram aprovados!
                        </div>
                    )}
                    {totalRestante > 0 && (
                        <div className="mb-4 p-3 bg-red-100 text-red-800 rounded">
                            <strong>Restante a pagar:</strong> {formatarValor(totalRestante)}
                        </div>
                    )} */}

                    <table className="min-w-full bg-white">
                        <thead>
                            <tr className="bg-gray-50">
                                <th className="py-3 px-4 text-left">Método</th>
                                <th className="py-3 px-4 text-center">Status</th>
                                <th className="py-3 px-4 text-right">Valor</th>
                            </tr>
                        </thead>
                        <tbody>
                            {order.formasPagamento.map((p, i) => (
                                <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                                    <td className="py-3 px-4">{p.metodo}</td>
                                    <td className="py-3 px-4 text-center">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${p.status === "em análise"
                                            ? "bg-yellow-100 text-yellow-800"
                                            : p.status === "aprovado"
                                                ? "bg-green-100 text-green-800"
                                                : "bg-gray-100 text-gray-800"
                                            }`}>
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-right">{formatarValor(p.valor)}</td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr className="bg-gray-100 font-bold">
                                <td className="py-3 px-4" colSpan={2}>Total Aprovado</td>
                                <td className="py-3 px-4 text-right">{formatarValor(totalPago)}</td>
                            </tr>
                            {/*  <tr className="bg-gray-100 font-bold">
                                <td className="py-3 px-4" colSpan={2}>Total Adicionado</td>
                                <td className="py-3 px-4 text-right">{formatarValor(totalAdicionado)}</td>
                            </tr>
                            <tr className="bg-gray-100 font-bold">
                                <td className="py-3 px-4" colSpan={2}>Total Restante</td>
                                <td className="py-3 px-4 text-right">{formatarValor(totalRestante)}</td>
                            </tr> */}
                        </tfoot>
                    </table>
                </div>
            )}
        </div>
    );
};

export default ResumoPedido;
