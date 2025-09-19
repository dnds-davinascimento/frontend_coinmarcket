// permissions.ts
export const rolePermissions: Record<string, string[]> = {
  Vendedor: ["/vendas", "/clientes", "/entregas"],
  "Supervisor de Logística": ["/entregas", "/rotas", "/gerenciadorderotas"],
  Gerente: ["/vendas", "/entregas", "/rotas", "/clientes", "/usuarios"],
  Motorista: ["/rotas"], 
  // aqui você vai expandindo para os outros cargos...
  CEO: [
    "/painel",
    "/vendas",
    "/entregas",
    "/rotas",
    "/gerenciadorderotas",
    "/clientes",
    "/produtos",
    "/categorias",
    "/usuarios",
    "/credenciais",
  ],
};
