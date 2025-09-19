export interface EnderecoEntrega {
  logradouro: string;
  numero: string;
  bairro: string;
  descricaoCidade: string;
  estado: string;
  cep: string;
}
interface IEntregaAnexo {
  data: Date;
  usuario: string;
  nome: 'comprovante_entrega' | 'outro';
  observacao?: string;
  url: string;
  key?: string;
}

interface IEntregaHistorico {
  usuario: string;
  data: Date;
  acao: string;
}

interface IObservacao {
  data: Date;
  usuario: string;
  texto: string;
}
export interface Entrega {
  _id: string;
  nome: string;
  numero_nf: string;
  status_entrega: string;
  endereco_entrega: EnderecoEntrega;
  link_da_localizacao?: string;
  anexos?: IEntregaAnexo[];
  historico: IEntregaHistorico[];
  observacoes?: IObservacao[];
  sequencia: number;
  telefone?: string;
  responsavelPorReceber: {
    nome: string;
    telefone: string;
  };

}

export interface Veiculo {
  _id: string;
  placa: string;
  modelo: string;
  ano: number;
  cor: string;
  status: string;
  nome: string;
  capacidadePeso: number;
  capacidadeVolume: number;
  createdAt: string; // ou Date, mas padroniza
  updatedAt: string;
}

export interface Rota {
  _id: string;
  numero: string;
  motorista: { nome: string; id: string };
  veiculo: {
    id: string;
    nome: string;
    placa: string;
    modelo: string;
    cor: string;
    ano: number;
  };
  link_da_Rota_maps?: string;
  data: string; // ou Date, mas padroniza
  entregas: Entrega[];
  status: "pendente" | "em_transporte" | "concluida" | "cancelada";
}
export interface Motorista {
  email: string;
  name: string;
  _id: string;
}
export interface Anexo {
  _id: string;
  data: Date;
  usuario: string;
  nome: string;
  observacao?: string;
  url: string;
  key?: string;
}
export interface EnderecoEntrega {
  logradouro: string;
  numero: string;
  bairro: string;
  descricaoCidade: string;
  estado: string;
  cep: string;
}