import React, { useState, useRef } from "react";
import { formatarValor } from "@/utils/formatarValor";
import Swal from "sweetalert2";
import axios from "axios";
import { useAuthHeaders } from "@/app/hooks/useAuthHeaders";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { deleteFile, uploadFileToS3 } from "@/services/s3Service"; // Importa a função de upload para o S3
import { IoIosAttach } from "react-icons/io";
import { IoTrashBinOutline } from "react-icons/io5";
import { ResponseError } from "@/types/responseError";
import ResumoPedido from "../Notas/pedido";
import { useReactToPrint } from 'react-to-print';


interface IFormaPagamento {
  metodo: string; // 'Pix', 'Boleto', 'Cartão', etc
  valor: number;
  status: 'em análise' | 'aprovado' | 'rejeitado';
  parcelas?: {
    numero: number;
    valor: number;
    data_vencimento: Date;
  }[];
}
interface OrderDetailsProps {
  order: {
    _id: string;
    emitente: {
      razao_social: string;
      cnpj: string;
      endereco: {
        logradouro: string;
        numero: string;
        bairro: string;
        descricaoCidade: string;
        estado: string;
        cep: string;
      }[];
    };
    consumidor: {
      nome: string;
      cpf: string;
      email: string;
      contato: string;
      endereco: {
        logradouro: string;
        numero: string;
        bairro: string;
        descricaoCidade: string;
        estado: string;
        cep: string;
      }[];
    };
    formas_de_pagamento_array: IFormaPagamento[];
    anexos: {
      _id: string;
      nome: string;
      url: string;
      key: string;
      observacao?: string;
      usuario: string;
      data: string;
    }[];
    produtos: {
      nome: string;
      quantidade: number;
      preco_de_venda: number;
      precoTotal: number;
    }[];
    valorTotal: number;
    status_venda: string;
    createdAt: string;
    prazo_de_entrega?: string;
    estagio_do_processo: {
      data: string;
      acao: string;
      usuario: string;
    }[];
  };
}
interface RegistroTemporal {
  usuario: string;
  data: string;
  _id: string;
}

const OrderDetails = ({ order }: OrderDetailsProps) => {

  const { headers } = useAuthHeaders();
  const [loading, setLoading] = useState(true);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = String(date.getFullYear()).slice(-2); // Pega os dois últimos dígitos do ano
    return `${day}/${month}/${year}`;
  }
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

    } catch (err: any) {
      Swal.fire({ icon: "error", text: err?.response?.data?.msg || "Erro ao aprovar cliente", customClass: { confirmButton: "bg-red text-white" } });
    } finally {
      setLoading(false);
    }
  };
  const formatStatus = (status) =>
    status
      .replaceAll("_", " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());

  const [formasPagamento, setFormasPagamento] = useState(order.formas_de_pagamento_array || []);
  const [metodoSelecionado, setMetodoSelecionado] = useState(null);
  const [valorDigitado, setValorDigitado] = useState("");
  const [quantidadeParcelas, setQuantidadeParcelas] = useState(1);
  const [dataPrimeiroVencimento, setDataPrimeiroVencimento] = useState(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [tipoAnexo, setTipoAnexo] = useState<string>("");
  const [observacao, setObservacao] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [uploadResult, setUploadResult] = useState<null | { url: string; key: string }>(null);
  const metodos = ["Pix", "Boleto", "Cartão de Debito", "Cartão de Credito", "A Prazo", "Dinheiro", "Credito Do Cliente", "Vale Presente", "Outros"];

  const formatarValor = (valor) =>
    Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const totalPago = formasPagamento
    .filter(p => p.status === "aprovado")
    .reduce((acc, cur) => acc + Number(cur.valor), 0);

 const totalAdicionado = Number(
  formasPagamento.reduce((acc, cur) => acc + Number(cur.valor), 0).toFixed(2)
);

  const totalRestante = Number((order.valorTotal - totalAdicionado).toFixed(2));

  

  const tudoPago = formasPagamento.length > 0 &&
    formasPagamento.every(p => p.status === "aprovado");
  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }


  const handleSelecionarMetodo = (metodo) => {
    setMetodoSelecionado(metodo);
    setValorDigitado("");
  };

  const handleAdicionarPagamento = () => {
    const valor = parseFloat(valorDigitado);
    if (!valor || isNaN(valor) || valor <= 0) return;
    if (valor > totalRestante) {
      alert("Valor excede o total restante da nota.");
      return;
    }

    const novoPagamento: IFormaPagamento = {
      metodo: metodoSelecionado,
      valor,
      status: "em análise",
      parcelas:
        metodoSelecionado === "Cartão de Credito" || metodoSelecionado === "A Prazo"
          ? gerarParcelas(valor, quantidadeParcelas, dataPrimeiroVencimento)
          : undefined,

    };

    setFormasPagamento([...formasPagamento, novoPagamento]);
    setMetodoSelecionado(null);
    setValorDigitado("");
    setQuantidadeParcelas(1);
  };

  const gerarParcelas = (valorTotal, qtd, dataInicial) => {
    const valorParcela = parseFloat((valorTotal / qtd).toFixed(2));
    const primeiraData = new Date(dataInicial);
    const novasParcelas = Array.from({ length: qtd }).map((_, i) => ({
      numero: i + 1,
      valor: valorParcela,
      data_vencimento: new Date(
        primeiraData.getFullYear(),
        primeiraData.getMonth() + i,
        primeiraData.getDate()
      ),
    }));
    return novasParcelas;
  };


  const handleSalvar = () => {
    
    if (formasPagamento.length === 0) {
      Swal.fire({ icon: "error", text: "Nenhuma forma de pagamento adicionada", customClass: { confirmButton: "bg-red text-white" } });
      return;
    }

    const pagamentosValidos = formasPagamento.filter(p => p.valor > 0 && p.status !== "aprovado");

    if (pagamentosValidos.length === 0) {
      Swal.fire({ icon: "error", text: "Nenhum pagamento válido para enviar", customClass: { confirmButton: "bg-red text-white" } });
      return;
    }

    setLoading(true);
    axios.post(
      `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/addPaymentFor/${order._id}`,
      { formas_de_pagamento_array: pagamentosValidos },
      { headers, withCredentials: true }
    )
      .then(() => {
        Swal.fire({ icon: "success", title: "", customClass: { confirmButton: "bg-green text-white" } });
        setFormasPagamento([]);
        setMetodoSelecionado(null);
        setValorDigitado("");
        setQuantidadeParcelas(1);
        setDataPrimeiroVencimento(null);
      })
      .catch(err => {
        Swal.fire({ icon: "error", text: err?.response?.data?.msg || "Erro ao enviar pagamento para análise", customClass: { confirmButton: "bg-red text-white" } });
      })
      .finally(() => {
        setLoading(false);
      });
  };

const isValidFileType = (file) => {
  const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
  return file && allowedTypes.includes(file.type);
};

const handleAnexarDocumento = async (event) => {
  event.preventDefault();

  if (!selectedFile || !tipoAnexo) {
    Swal.fire({
      icon: "error",
      text: "Selecione um arquivo e informe o tipo de anexo",
      customClass: { confirmButton: "bg-red text-white" },
    });
    return;
  }

  if (!isValidFileType(selectedFile)) {
    Swal.fire({
      icon: "error",
      text: "⚠️ Apenas arquivos JPEG, PNG ou PDF são permitidos.",
      customClass: { confirmButton: "bg-red text-white" },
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
      `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/attachDocument/${order._id}`,
      uploadData,
      { headers, withCredentials: true }
    );

    if (response.status === 200) {
      Swal.fire({
        icon: "success",
        text: "Documento anexado com sucesso!",
        customClass: { confirmButton: "bg-green text-white" },
      });
      setSelectedFile(null);
      setFilePreview(null);
      setTipoAnexo("");
      setObservacao("");
      setUploadResult(uploadResult);
    } else {
      Swal.fire({
        icon: "error",
        text: "Erro ao anexar documento",
        customClass: { confirmButton: "bg-red text-white" },
      });
    }
  } catch (error) {
    console.error("Erro ao anexar documento:", error);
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
};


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
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/removeAttach/${order._id}`,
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
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    documentTitle: "Venda",
    bodyClass: "print-body",
    contentRef: componentRef,
  });




  return (
    <div className="bg-white rounded-lg shadow p-6">

      {/* Cabeçalho do Pedido */}
      <div className="border-b pb-4 mb-6">
        <h2 className="text-xl font-bold">Detalhes do Pedido </h2>
        <div>
          <button
            onClick={handlePrint}
            className="bg-blue text-black px-4 py-2 rounded hover:bg-blue-700"
          >
            Gerar PDF da Venda
          </button>

          <div ref={componentRef} className="hidden print:block">
            <ResumoPedido order={{ ...order, formasPagamento }} />
          </div>
        </div>

        <div className="flex flex-wrap justify-between mt-4">
          <div>
            <p className="font-semibold">Data do Pedido:</p>
            <p>{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="font-semibold">Status:</p>
            <span
              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order.status_venda === "em análise" ? "bg-yellow-100 text-yellow-800" :
                order.status_venda === "aprovado_para_pagamento" ? "bg-blue-100 text-blue-800" :
                  order.status_venda === "aguardando_pagamento" ? "bg-orange-100 text-orange-800" :
                    order.status_venda === "pagamento_em_análise" ? "bg-purple-100 text-purple-800" :
                      order.status_venda === "pagamento_aprovado" ? "bg-green-100 text-green-800" :
                        order.status_venda === "pedido_separado" ? "bg-indigo-100 text-indigo-800" :
                          order.status_venda === "pedido_entregue" ? "bg-teal-100 text-teal-800" :
                            order.status_venda === "recebido_pelo_cliente" ? "bg-green-200 text-green-900" :
                              "bg-gray-100 text-gray-800"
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

      {/* Seção de Informações */}
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Informações do Cliente */}
        <div className="border p-4 rounded-lg">
          <h3 className="font-bold text-lg mb-3">Informações do Cliente</h3>
          <p><span className="font-semibold">Nome:</span> {order.consumidor.nome}</p>
          <p><span className="font-semibold">CPF:</span> {order.consumidor.cpf}</p>
          <p><span className="font-semibold">Email:</span> {order.consumidor.email}</p>
          <p><span className="font-semibold">Telefone:</span> {order.consumidor.contato}</p>

          <h4 className="font-bold mt-4 mb-2">Endereço de Entrega</h4>
          {order.consumidor.endereco.map((endereco, index) => (
            <div key={index}>
              <p>{endereco.logradouro}, {endereco.numero}</p>
              <p>{endereco.bairro} - {endereco.descricaoCidade}/{endereco.estado}</p>
              <p>CEP: {endereco.cep}</p>
            </div>
          ))}
        </div>

        {/* Informações da Loja */}
        <div className="border p-4 rounded-lg">
          <h3 className="font-bold text-lg mb-3">Informações da Loja</h3>
          <p><span className="font-semibold">Razão Social:</span> {order.emitente.razao_social}</p>
          <p><span className="font-semibold">CNPJ:</span> {order.emitente.cnpj}</p>

          <h4 className="font-bold mt-4 mb-2">Endereço da Loja</h4>
          {order.emitente.endereco.map((endereco, index) => (
            <div key={index}>
              <p>{endereco.logradouro}, {endereco.numero}</p>
              <p>{endereco.bairro} - {endereco.descricaoCidade}/{endereco.estado}</p>
              <p>CEP: {endereco.cep}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Produtos do Pedido */}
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
              {order.produtos.map((produto, index) => (
                <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="py-3 px-4">{produto.nome}</td>
                  <td className="py-3 px-4 text-center">{produto.quantidade}</td>
                  <td className="py-3 px-4 text-right">{formatarValor(produto.preco_de_venda)}</td>
                  <td className="py-3 px-4 text-right">{formatarValor(produto.precoTotal)}</td>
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
      {order.status_venda !== "em análise" && order.status_venda !== "cancelado" && (
        <>
          {/* Formas de Pagamento */}
          <div className="mb-8">
            <h3 className="font-bold text-lg mb-4">Formas de Pagamento</h3>
            {totalAdicionado > totalPago && (
              <div className="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded">
                Pagamento de <strong>{formatarValor(totalAdicionado - totalPago)}</strong> em análise. Envie comprovante, se necessário, para agilizar a aprovação.
              </div>
            )}

            {tudoPago && (
              <div className="mb-4 p-3 bg-green-100 text-green-800 rounded">
                Todos os pagamentos foram aprovados!
              </div>
            )}
            {totalRestante > 0 && (
              <div className="mb-4 p-3 bg-red-100 text-red-800 rounded">
                <strong>Atenção:</strong> O total restante a ser pago é de {formatarValor(totalRestante)}
              </div>
            )}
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
                  {formasPagamento.map((pagamento, index) => (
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
                    <td className="py-3 px-4" colSpan={2}>Total Aprovado</td>
                    <td className="py-3 px-4 text-right">{formatarValor(totalPago)}</td>
                  </tr>
                  <tr className="bg-gray-100 font-bold">
                    <td className="py-3 px-4" colSpan={2}>Total Adicionado (em análise)</td>
                    <td className="py-3 px-4 text-right">{formatarValor(totalAdicionado - totalPago)}</td>
                  </tr>
                  <tr className="bg-gray-100 font-bold">
                    <td className="py-3 px-4" colSpan={2}>Total Restante</td>
                    <td className="py-3 px-4 text-right">{formatarValor(order.valorTotal - totalAdicionado)}</td>
                  </tr>

                </tfoot>

              </table>
            </div>

            {/* ADICIONAR NOVA FORMA */}
            {!tudoPago && (
              <div className="mt-6">
                <h4 className="font-semibold mb-2">Adicionar forma de pagamento</h4>
                <div className="flex flex-wrap gap-4">
                  {metodos.map((metodo) => (
                    <div key={metodo} className="flex items-center gap-2">
                      <button
                        onClick={() => handleSelecionarMetodo(metodo)}
                        className={`px-4 py-2 rounded font-medium border ${metodoSelecionado === metodo ? "bg-blue-600 text-white" : "bg-gray-100"
                          }`}
                      >
                        {metodo}
                      </button>

                      {metodoSelecionado === metodo && (
                        <div className="flex flex-wrap items-center gap-2 w-full">
                          <label htmlFor="valor" className="w-full sm:w-auto">Valor</label>
                          <input
                            type="number"
                            placeholder="Valor"
                            className="border px-2 py-1 rounded w-full sm:w-32"
                            value={valorDigitado}
                            onChange={(e) => setValorDigitado(e.target.value)}
                          />

                          {(metodoSelecionado === "Cartão de Credito" || metodoSelecionado === "A Prazo") && (
                            <>
                              <label htmlFor="parcelas" className="w-full sm:w-auto">QT parcelas</label>
                              <input
                                type="number"
                                min={1}
                                max={12}
                                value={quantidadeParcelas}
                                onChange={(e) => setQuantidadeParcelas(parseInt(e.target.value))}
                                className="border px-2 py-1 rounded w-full sm:w-20"
                                placeholder="Parcelas"
                              />

                              <label htmlFor="dataPrimeiroVencimento" className="w-full sm:w-auto">Data do 1º vencimento</label>
                              <DatePicker
                                selected={dataPrimeiroVencimento}
                                onChange={(date: Date | null) => setDataPrimeiroVencimento(date)}
                                dateFormat="dd/MM/yyyy"
                                placeholderText="Vencimento da 1ª parcela"
                                className="border px-2 py-1 rounded w-full sm:w-auto"
                              />
                            </>
                          )}

                          <button
                            onClick={handleAdicionarPagamento}
                            className={`px-3 py-1 rounded w-full sm:w-auto ${valorDigitado && parseFloat(valorDigitado) > 0 && parseFloat(valorDigitado) <= totalRestante
                              ? "bg-green-600 text-white hover:bg-green-700"
                              : "bg-gray-300 text-gray-500 cursor-not-allowed"
                              }`}
                            disabled={
                              !valorDigitado ||
                              isNaN(parseFloat(valorDigitado)) ||
                              parseFloat(valorDigitado) <= 0 ||
                              parseFloat(valorDigitado) > totalRestante
                            }
                          >
                            Confirmar
                          </button>
                        </div>
                      )}


                    </div>
                  ))}
                </div>

                {/* BOTÃO SALVAR */}
                {formasPagamento.length > 0 && totalAdicionado === order.valorTotal && (
                  <div className="mt-4">
                    <button
                      onClick={handleSalvar}
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                    >
                      Enviar pagamento para análise
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>



          {/* ANEXOS JÁ ENVIADOS */}
          {order?.anexos?.length > 0 && (
            <div className="mt-8">
              <h3 className="font-bold text-lg mb-4">Anexos já enviados</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {order.anexos.map((anexo) => {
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
          {/* Estágio do Processo */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Estágio do Processo</h2>
              <button
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
                onClick={() => handleAdvanceStage(order._id)}
              >
                Avançar Estágio
              </button>
            </div>

            <div className="space-y-3">
              {order.estagio_do_processo.map((estagio, index) => (
                <TimelineItem
                  key={index}
                  item={{ ...estagio, _id: (estagio as any)._id ?? `${index}` }}
                  color="green"
                />
              ))}
            </div>
          </div>
          {/* Histórico do Pedido */}
          <div>
            <h3 className="font-bold text-lg mb-4">Histórico do Pedido</h3>
            <div className="space-y-4">
              {order.estagio_do_processo.map((estagio, index) => (
                <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                  <div className="flex justify-between">
                    <p className="font-semibold">{formatStatus(estagio.acao)}</p>
                    {/* <p className="text-sm text-gray-500">{formatDate(estagio.data)}</p> */}
                  </div>
                  <p className="text-sm">Por: {estagio.usuario}</p>
                </div>
              ))}
            </div>
          </div>
        </>
      )

      }


      {/* Prazo de Entrega (se existir) */}
      {order.prazo_de_entrega && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="font-semibold">Previsão de Entrega:</p>
          <p>{formatDate(order.prazo_de_entrega)}</p>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;