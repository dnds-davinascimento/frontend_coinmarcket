export type Category = {
  _id: string;
  nome: string;
  categoria_da_loja?: {
    _id: string;
    nome: string;
  };
  parient?: {
    _id: string;
    nome: string;
  };
  subcategorias?: Array<{
    id: string;
    nome: string;
  }>;
  createdAt: string;
};
