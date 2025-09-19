"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}
export interface OrdemVendaResponse {
  sucesso: boolean;
  mensagem: string | null;
  tipo: string | null;
  complementoTipo: string | null;
  statusCode: number;
  dados: DadosOrdemVenda;
}

export interface DadosOrdemVenda {
  ordem: number;
  filial: string;
  sequencia: number;
  cliente: ClienteDetalhes;
  tipo_Operacao: string;
  tipo_Selecionado: string;
  codigo_Cliente: number;
  codigo_Vendedor_1: number;
  codigo_Vendedor_2: number;
  data: string;
  total_Com_Desconto: number;
  total_Sem_Desconto: number;
  desconto_Total_Geral: number;
  observacao: string;
  entrega: Entrega;
  documento_Fiscais: DocumentoFiscal[];
  levarMaquina: boolean;
  parcelas: number;
}
export interface Entrega {
  volume: number;
  pesoBruto: number;
  pesoLiquido: number;
  opcoesFreteTipoEndereco: string;
  opcoesFretePagoPor: string;
  naoSomarFreteTotalNota: boolean;
  endereco: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
  cEP: string;
  dataPrometidoPara: string;
  situacao: string;
  entregueEm: string | null;
  entreguePara: string;
  placa: string;
  placaUF: string;
  rNTC: string;
  valor: number;
  modoEntrega: string;
  observacao: string;
}

export interface DocumentoFiscal {
  numero: string;
  data_Emissao: string;
  situacao: string;
  xML_Documento: string;
  xML_Autorizacao: string;
}
interface Contatos {
  ordem: number;
  codigo: number;
  nome: string;
  email: string;
  telefone: string;
  celular: string;
  observacao: string;
}
interface ClienteDetalhes {
  ordem: number;
  codigo: number;
  nome: string;
  fantasia: string;
  tipo: string;
  fisicaJuridica: string;
  cpfCnpj: string;
  rg: string;
  ie: string;
  cep: string;
  endereco: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
  pais: string;
  telefone1: string;
  telefone2: string;
  fax: string;
  lGPD_Receber_Campanhas_Marketing: boolean;
  lGPD_Receber_Contato_Situacao_Pedido: boolean;
  lGPD_Telefone_Contato_Formatado: string;
  entregaCep: string;
  entregaEndereco: string;
  entregaComplemento: string;
  entregaBairro: string;
  entregaCidade: string;
  entregaNumero: string;

  entregaUf: string;
  entregaPais: string;
  entregaPontoRef1: string;
  entregaPontoRef2: string;
  faturamentoCep: string;
  faturamentoEndereco: string;
  faturamentoNumero: string;
  faturamentoComplemento: string;
  faturamentoBairro: string;
  faturamentoCidade: string;
  faturamentoUf: string;
  faturamentoPais: string;
  faturamentoPontoRef1: string;
  faturamentoPontoRef2: string;
  indicadorIE: number;
  vendedor1: {
    ordem: number;
    codigo: number;
    nome: string;
  };
  vendedor2: {
    ordem: number;
    codigo: number;
    nome: string;
  };
  tabelaPrecosPadrao: string;
  codigoClasse: number;
  codigoFilial: number;
  filialExclusiva: boolean;
  urlContatos: string;
  utiliza_Fidelidade: boolean;
  contatos: Contatos[];
  inativo: boolean;
  comentariosGerente: string;
}


// ... (mantenha as interfaces existentes)

const ModalLancarEntrega: React.FC<ModalProps> = ({ isOpen, onClose }) => {
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();
  const [sequencia, setSequencia] = useState<string>("");
  const [codigoCliente, setCodigoCliente] = useState<number | null>(null);
  const [dadosEncontrados, setDadosEncontrados] = useState<DadosOrdemVenda | null>(null);
  const [erroBusca, setErroBusca] = useState<string | null>(null);

  // Estados para todos os campos do formulário
  const [nome, setNome] = useState("");
  const [contato, setContato] = useState("");
  const [email, setEmail] = useState("");
  const [numeroNF, setNumeroNF] = useState("");
  const [endereco, setEndereco] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [bairro, setBairro] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [cep, setCep] = useState("");
  const [observacao, setObservacao] = useState("");
  const [levarMaquina, setLevarMaquina] = useState(false);
  const [parcelas, setParcelas] = useState(1);
  const [linkLocalizacao, setLinkLocalizacao] = useState("");
  const [filialSelecionada, setFilialSelecionada] = useState("");
  const [filiaisDestinoSelecinado, setFiliaisDestinoSelecionado] = useState("");
  const [tipoSelecionada, setTipoSelecionada] = useState("");
  const [mostrarContatoExtra, setMostrarContatoExtra] = useState(false);
  const [contatoExtraNome, setContatoExtraNome] = useState("");
  const [contatoExtraTelefone, setContatoExtraTelefone] = useState("");
  // Estado para controle da transferência
  const [isTransferencia, setIsTransferencia] = useState(false);

  const idUser = localStorage.getItem("id");
  const nameUser = localStorage.getItem("name");

  const isResponseError = (error: unknown): error is ResponseError => {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  };

  const loadOrderData = async () => {
    if (sequencia.length !== 6) return;

    setLoading(true);
    setErroBusca(null);
    try {
      const response = await axios.get<OrdemVendaResponse>(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getsequencia?sequencia=${sequencia}`,
        { headers, withCredentials: true }
      );

      if (response.data.sucesso) {
        setDadosEncontrados(response.data.dados);
        // Preenche os campos automaticamente
        preencherCampos(response.data.dados);
      } else {
        setErroBusca(response.data.mensagem || "Sequência não encontrada");
        limparCampos();
      }
    } catch (error) {
      if (isResponseError(error)) {
        setErroBusca(error.response?.data?.msg || "Erro ao buscar sequência");
      } else {
        setErroBusca("Erro desconhecido ao buscar sequência");
      }
      limparCampos();
    } finally {
      setLoading(false);
    }
  };
  /* função para bucar clinetes da idealSoft */
  const loadCustomerByCodigo = async () => {
    if (!codigoCliente) return;

    setLoading(true);
    setErroBusca(null);
    try {
      const response = await axios.get<ClienteDetalhes>(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getCustomersByCodigoIdealSoft?codigo=${codigoCliente}`,
        { headers, withCredentials: true }
      );

      if (response.data) {

        const cliente = response.data;
        setNome(cliente.nome);
        setContato(cliente.telefone1 || "");
        setEmail(cliente.contatos[0]?.email || "");
        setEndereco(cliente.endereco || cliente.endereco || "");
        setComplemento(cliente.entregaComplemento || cliente.complemento || "");
        setBairro(cliente.entregaBairro || cliente.bairro || "");
        setCidade(cliente.entregaCidade || cliente.cidade || "");
        setNumero(cliente.entregaNumero || cliente.numero || "");
        setEstado(cliente.entregaUf || cliente.uf || "");
        setCep(cliente.entregaCep || cliente.cep || "");

        setLinkLocalizacao("");
        setFilialSelecionada("");
        setTipoSelecionada("");
      }
    } catch (error) {
      if (isResponseError(error)) {
        setErroBusca(error.response?.data?.msg || "Erro ao buscar sequência");
      } else {
        setErroBusca("Erro desconhecido ao buscar sequência");
      }
      limparCampos();
    } finally {
      setLoading(false);
    }
  };

  const preencherCampos = (dados: DadosOrdemVenda) => {
    setNome(dados.cliente.nome);
    setContato(dados.cliente.telefone1 || "");
    setEmail(dados.cliente.contatos[0]?.email || "");
    setNumeroNF(dados.documento_Fiscais[0]?.numero || "");
    setEndereco(dados.entrega.endereco);
    setNumero(dados.entrega.numero);
    setComplemento(dados.entrega.complemento);
    setBairro(dados.entrega.bairro);
    setCidade(dados.entrega.cidade);
    setEstado(dados.entrega.estado);
    setCep(dados.entrega.cEP);
    setObservacao(dados.entrega.observacao || "");
    setLevarMaquina(dados.levarMaquina || false);
    setParcelas(dados.parcelas || 1);
    setCodigoCliente(dados.codigo_Cliente || null);
  };

  const limparCampos = () => {
    // Mantém apenas a sequência e número da NF (que pode ser a própria sequência)
    setNome("");
    setContato("");
    setEmail("");
    setNumeroNF(sequencia);
    setEndereco("");
    setNumero("");
    setComplemento("");
    setBairro("");
    setCidade("");
    setEstado("");
    setCep("");
    setObservacao("");
    setLevarMaquina(false);
    setParcelas(1);
    setLinkLocalizacao("");
    setFilialSelecionada("");
    setTipoSelecionada("");
    setContatoExtraNome("");
    setContatoExtraTelefone("");
    setMostrarContatoExtra(false);
  };

  useEffect(() => {
    if (isOpen && sequencia.length === 6) {
      loadOrderData();
    }
  }, [isOpen, sequencia]);
  // Validações básicas campo a campo
  const camposObrigatorios: Record<string, any> = {
    "Nome": nome,
    "Contato": contato,
    "Endereço": endereco,
    "Número": numero,
    "Bairro": bairro,
    "Cidade": cidade,
    "Estado": estado,
    "CEP": cep,
  };
  const confirmarEntrega = async () => {
    if (!nameUser || !idUser) {
      Swal.fire({
        icon: "error",
        text: "Usuário não encontrado. Por favor, faça login novamente.",
        customClass: {
          confirmButton: "bg-red-500 text-white hover:bg-red-600",
        },
      });
      return;
    }

    for (const [campo, valor] of Object.entries(camposObrigatorios)) {
      if (!valor || (typeof valor === "string" && valor.trim() === "")) {
        Swal.fire({
          icon: "warning",
          text: `O campo "${campo}" é obrigatório. Por favor, preencha.`,
          customClass: {
            confirmButton: "bg-yellow-500 text-white hover:bg-yellow-600",
          },
        });
        return;
      }
    }
    // Validação específica para a sequência
    if (sequencia.length < 4) {
      Swal.fire({
        icon: "warning",
        text: "Sequência deve ter no mínimo 4 caracteres. Insira uma sequência válida.",
        customClass: {
          confirmButton: "bg-yellow-500 text-white hover:bg-yellow-600",
        },
      });
      return;
    }

    // Validação específica para a codigo do cliente 
    if (codigoCliente === null || codigoCliente <= 0) {
      Swal.fire({
        icon: "warning",
        text: "Por favor, informe um código de cliente válido.",
        customClass: {
          confirmButton: "bg-yellow-500 text-white hover:bg-yellow-600",
        },
      });
      return;
    }


    if (!filialSelecionada) {
      Swal.fire({
        icon: "warning",
        text: "Por favor, selecione uma filial para a entrega.",
        customClass: {
          confirmButton: "bg-yellow-500 text-white hover:bg-yellow-600",
        },
      });
      return;
    }

    if (!tipoSelecionada) {
      Swal.fire({
        icon: "warning",
        text: "Por favor, selecione o tipo de entrega.",
        customClass: {
          confirmButton: "bg-yellow-500 text-white hover:bg-yellow-600",
        },
      });
      return;
    }

    if ((contatoExtraNome || contatoExtraTelefone) && (!contatoExtraNome || !contatoExtraTelefone)) {
      Swal.fire({
        icon: "warning",
        text: "Por favor, preencha ambos os campos do contato extra ou deixe em branco.",
        customClass: {
          confirmButton: "bg-yellow-500 text-white hover:bg-yellow-600",
        },
      });
      return;
    }

    const entrega = {
      sequencia,
      codigo_Cliente: dadosEncontrados?.codigo_Cliente || codigoCliente || 0, // 0 para manual
      levarMaquina,
      parcelas: levarMaquina ? parcelas : 0,
      link_da_localizacao: linkLocalizacao,
      consumidor_nome: nome,
      consumidor_email: email,
      consumidor_contato: contato,
      numero_nf: numeroNF,
      tipo_Operacao: dadosEncontrados?.tipo_Operacao || "VENDA",
      tipo_Selecionado: tipoSelecionada,
      filial: filialSelecionada,
      vendedor: {
        id: idUser,
        nome: nameUser,
      },
      endereco_entrega: {
        logradouro: endereco,
        numero,
        bairro,
        descricaoCidade: cidade,
        estado,
        cep,
      },
      status_entrega: "pendente",
      data_entrega: dadosEncontrados?.entrega.entregueEm
        ? new Date(dadosEncontrados.entrega.entregueEm)
        : undefined,
      historico: [
        {
          usuario: nameUser,
          data: new Date(),
          acao: dadosEncontrados
            ? "Entrega criada a partir da ordem de venda"
            : "Entrega criada manualmente",
        },
      ],
      observacoes: observacao ? [
        {
          data: new Date(),
          usuario: nameUser,
          texto: observacao,
        }
      ] : [],
      responsavelPorReceber: {
        nome: contatoExtraNome.trim(),
        telefone: contatoExtraTelefone.trim(),
      }
    };

    setLoading(true);
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/createEntrega`,
        entrega,
        { headers, withCredentials: true }
      );

      if (response.status === 201) {
        Swal.fire({
          icon: "success",
          text: "Entrega confirmada com sucesso!",
          customClass: {
            confirmButton: "bg-green-500 text-white hover:bg-green-600",
          },
        });
        // Limpar tudo
        setSequencia("");
        setDadosEncontrados(null);
        limparCampos();
        onClose();
      }
    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao confirmar entrega",
          customClass: {
            popup: "z-[999999]",
            confirmButton: "bg-red-500 z-100 text-white hover:bg-red-600",
          },
        });
      }
    } finally {
      setLoading(false);
    }
  };



  const filiaisDestino = {
    "Croi BR": {
      nome: "Croi BR",
      telefone: "(91) 3235-4977",
      endereco: "Rodovia BR 316, Km 03, 1962",
      bairro: "Atalaia",
      cidade: "Ananindeua",
      estado: "PA",
      cep: " 67013-000",
      numero: "1962",
      complemento: "Loja 01",
      codigo: 13,
    },
    "Croi SB": {
      nome: "Croi SB",
      telefone: "(91) 3346-5555",
      endereco: "São Benedito, 15",
      bairro: "Atalaia",
      cidade: "Ananindeua",
      estado: "PA",
      cep: "67013-000",
      numero: "15",
      complemento: "Loja 02",
      codigo: 1,
    },
    "Croi OB": {
      nome: "Croi OB",
      telefone: "(91) 3212-6045",
      endereco: "Rua Oliveira Belo, 73",
      bairro: "Umarizal",
      cidade: "Belém",
      estado: "PA",
      cep: "66050-380",
      numero: "73",
      complemento: " R. Oliveira Belo, 73 - Umarizal, Belém - PA, 66050-380",
      codigo: 7,
    },
    "CROI IC": {
      nome: "CROI IC",
      telefone: "(91) 3346-5220",
      endereco: "Rodovia Augusto Montenegro, nº 8.000 - Loja 11 - Complexo Burger King",
      bairro: "Parque Verde",
      cidade: "Belém",
      estado: "PA",
      cep: "66823-010",
      numero: "8000",
      complemento: "Loja 11 - Complexo Burger King",
      codigo: 11,
    },
    "Croi CT": {
      nome: "Croi CT",
      telefone: "(91) 98868-0275",
      endereco: "Rua Senador Antônio Lemos, 684",
      bairro: "Centro",
      cidade: "Castanhal",
      estado: "PA",
      cep: "68745-010",
      numero: "684",
      complemento: "Ao lado do banco Banpará,",
      codigo: 14,
    },
  };
    /* fazer chamada para o cep para buscar todos os dados do endereço */
    const handleZipCodeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setCep(value);
  
      if (value.length === 8) {
        try {
          const response = await axios.get(`https://viacep.com.br/ws/${value}/json/`);
          const data = response.data;
          
  
          if (!data.erro) {
            setEndereco(data.logradouro || "");
            setBairro(data.bairro || "");
            setCidade(data.localidade || "");
            setEstado(data.uf || "");
            setComplemento(data.complemento || "");
           
          } else {
           
          }
        } catch (error) {
          
       
        }
      }
    };
    useEffect(() => {
     if (cep.length === 8) {
        handleZipCodeChange({ target: { value: cep } } as React.ChangeEvent<HTMLInputElement>);
      }
    }, [cep]);

    if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-6xl w-full overflow-y-auto max-h-[90vh]">
        <h2 className="text-xl font-semibold mb-4">Lançar Entrega</h2>

        {/* Campo de sequência */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Sequência<span className="text-red-500">*</span></label>
          <input
            type="text"
            value={sequencia}
            onChange={(e) => setSequencia(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg"
            placeholder="Digite a sequência da entrega"
            maxLength={6}
          />
          {erroBusca && (
            <p className="text-red-500 text-sm mt-1">
              {erroBusca} - Preencha os dados manualmente
            </p>
          )}
        </div>
        {/* Campo Codigo do cliente */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Código do Cliente</label>
          <input
            type="number"
            value={codigoCliente || ""}
            onChange={(e) => setCodigoCliente(Number(e.target.value))}
            className="w-full p-2 border border-gray-300 rounded-lg"
            placeholder="Digite o código do cliente"
          />
          <button
            onClick={loadCustomerByCodigo}
            className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Buscar Cliente
          </button>
        </div>

        <label className="block text-sm font-medium mb-2 col-span-1 md:col-span-2">
          <input
            type="checkbox"
            className="mr-2"
            checked={isTransferencia}
            onChange={(e) => setIsTransferencia(e.target.checked)}
          />
          Transferência para outra filial
        </label>

        {/* Formulário de entrega */}
        <div className="mb-4">
          <h3 className="text-lg font-bold mb-2 text-blue-600">
            {dadosEncontrados ? "Dados da Entrega" : "Preencha os dados da entrega"}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {isTransferencia && (
              <label className="block text-sm font-medium mb-2 col-span-1 md:col-span-2">
                Selecione a filial de destino
                <select
                  className="border border-gray-300 p-2 rounded w-full"
                  value={filiaisDestinoSelecinado}
                  onChange={(e) => {
                    const filial = e.target.value;
                    setFiliaisDestinoSelecionado(filial);


                    // Preenche dados da entrega com base na filial selecionada
                    if (filial && filiaisDestino[filial]) {
                      const dados = filiaisDestino[filial];
                      setNome(dados.nome);
                      setContato(dados.telefone);
                      setEndereco(dados.endereco);
                      setNumero(dados.numero);
                      setComplemento(dados.complemento || "");
                      setCidade(dados.cidade);
                      setEstado(dados.estado);
                      setBairro(dados.bairro);
                      setCep(dados.cep);
                      setCodigoCliente(dados.codigo)
                    }
                  }}
                  required
                >
                  <option value="">Selecione uma filial</option>
                  {Object.keys(filiaisDestino).map((key) => (
                    <option key={key} value={key}>{key}</option>
                  ))}
                </select>
              </label>
            )}
            {/* Campos do formulário */}
            <label className="block text-sm font-medium mb-2">Nome <span className="text-red-500">*</span>
              <input
                type="text"
                className="p-2 rounded w-full border border-gray-300"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome do cliente"
                required
              />
            </label>

            <label className="block text-sm font-medium mb-2">Contato <span className="text-red-500">*</span>
              <input
                type="text"
                className="border border-gray-300 p-2 rounded w-full"
                value={contato}
                onChange={(e) => setContato(e.target.value)}
                placeholder="Telefone do cliente"
                required
              />
            </label>

            <label className="block text-sm font-medium mb-2">Email
              <input
                type="email"
                className="border border-gray-300 p-2 rounded w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email do cliente"
              />
            </label>

            <label className="block text-sm font-medium mb-2">Número da NF<span className="text-red-500">*</span>
              <input
                type="text"
                className="border border-gray-300 p-2 rounded w-full"
                value={numeroNF}
                onChange={(e) => setNumeroNF(e.target.value)}
                placeholder="Número da NF"
              />
            </label>

            <label className="block text-sm font-medium mb-2">CEP <span className="text-red-500">*</span>
              <input
                type="text"
                className="border border-gray-300 p-2 rounded w-full"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
                placeholder="CEP"
                required
              />
            </label>

            <label className="block text-sm font-medium mb-2">Endereço <span className="text-red-500">*</span>
              <input
                type="text"
                className="border border-gray-300 p-2 rounded w-full"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                placeholder="Endereço"
                required
              />
            </label>

            <label className="block text-sm font-medium mb-2">Número <span className="text-red-500">*</span>
              <input
                type="text"
                className="border border-gray-300 p-2 rounded w-full"
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                placeholder="Número"
                required
              />
            </label>

            <label className="block text-sm font-medium mb-2">Complemento
              <input
                type="text"
                className="border border-gray-300 p-2 rounded w-full"
                value={complemento}
                onChange={(e) => setComplemento(e.target.value)}
                placeholder="Complemento"
              />
            </label>

            <label className="block text-sm font-medium mb-2">Bairro <span className="text-red-500">*</span>
              <input
                type="text"
                className="border border-gray-300 p-2 rounded w-full"
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                placeholder="Bairro"
                required
              />
            </label>

            <label className="block text-sm font-medium mb-2">Cidade <span className="text-red-500">*</span>
              <input
                type="text"
                className="border border-gray-300 p-2 rounded w-full"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                placeholder="Cidade"
                required
              />
            </label>

            <label className="block text-sm font-medium mb-2">Estado <span className="text-red-500">*</span>
              <input
                type="text"
                className="border border-gray-300 p-2 rounded w-full"
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                placeholder="Estado"
                required
              />
            </label>

            <label className="block text-sm font-medium mb-2">Link da Localização
              <input
                type="text"
                className="border border-gray-300 p-2 rounded w-full"
                value={linkLocalizacao}
                onChange={(e) => setLinkLocalizacao(e.target.value)}
                placeholder="Link da Localização"
              />
            </label>

            <label className="block text-sm font-medium mb-2">Selecione a Filial <span className="text-red-500">*</span>
              <select
                className="border border-gray-300 p-2 rounded w-full"
                value={filialSelecionada}
                onChange={(e) => setFilialSelecionada(e.target.value)}
                required
              >
                <option value="">Selecione uma filial</option>
                <option value="Croi BR">Croi BR</option>
                <option value="Croi SB">Croi SB</option>
                <option value="Croi OB">Croi OB</option>
                <option value="Croi CT">Croi CT</option>
                <option value="CROI IC">CROI IC</option>
              </select>
            </label>

            <label className="block text-sm font-medium mb-2">Tipo de Entrega <span className="text-red-500">*</span>
              <select
                className="border border-gray-300 p-2 rounded w-full"
                value={tipoSelecionada}
                onChange={(e) => setTipoSelecionada(e.target.value)}
                required
              >
                <option value="">Selecione o tipo de entrega</option>
                <option value="NF e Boleto">NF e Boleto</option>
                <option value="Somente NF">Somente NF</option>
                <option value="Somente SG">Somente SG</option>
                <option value="Pagamento na Entrega com NF">Pagamento na Entrega com NF</option>
              </select>
            </label>

            <label className="block text-sm font-medium mb-2">Observações
              <textarea
                className="border border-gray-300 p-2 rounded w-full"
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder="Observações"
              />
            </label>

            <label className="block text-sm font-medium mb-2 col-span-1 md:col-span-2">
              <input
                type="checkbox"
                className="mr-2"
                checked={levarMaquina}
                onChange={(e) => {
                  setLevarMaquina(e.target.checked);
                  if (!e.target.checked) setParcelas(0);
                }}
              />
              Levar máquina de cartão
            </label>

            {levarMaquina && (
              <label className="block text-sm font-medium mb-2">
                Quantas vezes parcelar
                <select
                  className="border border-gray-300 p-2 rounded w-full"
                  value={parcelas}
                  onChange={(e) => setParcelas(Number(e.target.value))}
                >
                  {[...Array(12)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}x
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block text-sm font-medium mb-2 col-span-1 md:col-span-2">
              <input
                type="checkbox"
                className="mr-2"
                checked={mostrarContatoExtra}
                onChange={(e) => setMostrarContatoExtra(e.target.checked)}
              />
              Responsável por receber.
            </label>

            {mostrarContatoExtra && (
              <>
                <label className="block text-sm font-medium mb-2">
                  Nome do Contato
                  <input
                    type="text"
                    className="border border-gray-300 p-2 rounded w-full"
                    value={contatoExtraNome}
                    onChange={(e) => setContatoExtraNome(e.target.value)}
                    placeholder="Digite o nome"
                  />
                </label>

                <label className="block text-sm font-medium mb-2">
                  Telefone do Contato
                  <input
                    type="text"
                    className="border border-gray-300 p-2 rounded w-full"
                    value={contatoExtraTelefone}
                    onChange={(e) => setContatoExtraTelefone(e.target.value)}
                    placeholder="Digite o telefone"
                  />
                </label>
              </>
            )}
          </div>
        </div>

        {/* Botão de confirmar entrega */}
        <div className="mt-6">
          <button
            onClick={confirmarEntrega}
            className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Confirmar Entrega
          </button>
        </div>

        {/* Botão de fechar */}
        <div className="flex gap-4 mt-6">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-red text-white rounded-lg hover:bg-red-600"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalLancarEntrega;
