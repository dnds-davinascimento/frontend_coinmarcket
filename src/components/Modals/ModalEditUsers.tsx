"use client";
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import Swal from "sweetalert2";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  user_id:string;
}
interface ResponseError {
  response?: {
    data?: {
      msg?: string;
    };
  };
}

interface Permissions {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  _id: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
  cargo: string;
  password: string;
  user_store_id: string;
  paymentAlert:boolean;
  permissions: {
    user: Permissions;
    product: Permissions;
    order: Permissions;
    delivery: Permissions;
    route: Permissions;
    client:Permissions;
  };
  createdAt: string;
  updatedAt: string;
  __v: number;
}


const ModalEditUsers: React.FC<ModalProps> = ({ isOpen, onClose, user_id }) => {
  const { headers } = useAuthHeaders(); // Pega o config com os headers
  const { setLoading } = useLoading();
    const config = useAuthHeaders();

  // Estados para os dados do usuário
  const [nome, setNome] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [cargo, setCargo] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [paymentAlert, setPaymentAlert] = useState<boolean>(false);

  // Estados para as permissões
  const [permissions, setPermissions] = useState({
    user: { view: false, create: false, edit: false, delete: false },
    product: { view: false, create: false, edit: false, delete: false },
    order: { view: false, create: false, edit: false, delete: false },
    delivery: { view: false, create: false, edit: false, delete: false },
    route: { view: false, create: false, edit: false, delete: false },
    client: { view: false, create: false, edit: false, delete: false },
  });
  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }
    // Função para buscar os usuários da API
// memoiza a função, listando as dependências que ela usa
const fetchUser = useCallback(async (user_id: string) => {
  setLoading(true);

  const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/UserById/${user_id}`;

  try {
    const response = await axios.get<User>(url, { headers, withCredentials: true });
    if (response) {
      setNome(response.data.name);
      setEmail(response.data.email);
      setCargo(response.data?.cargo || ""); // Verifica se o campo cargo existe
      setPaymentAlert(response.data.paymentAlert);
      setPermissions({
  user: response.data.permissions?.user || { view: false, create: false, edit: false, delete: false },
  product: response.data.permissions?.product || { view: false, create: false, edit: false, delete: false },
  order: response.data.permissions?.order || { view: false, create: false, edit: false, delete: false },
  delivery: response.data.permissions?.delivery || { view: false, create: false, edit: false, delete: false },
  route: response.data.permissions?.route || { view: false, create: false, edit: false, delete: false },
  client: response.data.permissions?.client  || { view: false, create: false, edit: false, delete: false },
});

    }
  } catch (error) {
    if (isResponseError(error)) {
      Swal.fire({
        icon: "error",
        text: error.response?.data?.msg || "Erro desconhecido",
      });
    }
  } finally {
    setLoading(false);
  }
}, [headers]); // depende do headers que você usa dentro

useEffect(() => {
  if (user_id) {
    fetchUser(user_id);
  }
}, [user_id, fetchUser]); // adiciona fetchUser aqui, porque ela tá memoizada
  // Função para lidar com a criação de usuário
  const edit_user = async () => {
    setLoading(true); // Inicia o carregamento

    const body = {
      name: nome,
      email: email,
      cargo: cargo,
      password: password,
      paymentAlert,
      permissions: permissions,
    };

    // Envia os dados do novo usuário para o backend usando Axios
    try {
      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/edit_user_shofusion/${user_id}`,
        body,
        { headers, withCredentials: true }
      );

      if (response.status === 201) {
        Swal.fire({
          icon: "success",
          title: "Usuário atualizado com sucesso!",
          customClass: {
            confirmButton: "bg-green-500 text-white hover:bg-green-600",
          },
         
        });
        onClose()
      }
    } catch (error) {
     

      // Verifica se o erro possui uma resposta com a mensagem específica do backend
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro desconhecido",
          customClass: {
            confirmButton: "bg-red-500 text-white hover:bg-red-600",
          },
        });
      }
    }finally{
      setLoading(false);
    }
  };

  if (!isOpen) return null;
  const handlepaymentAlertChange = () => {
    setPaymentAlert(!paymentAlert);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-4xl w-full overflow-y-auto max-h-[80vh]">
        <h2 className="text-xl font-bold mb-4">Editar Usuário</h2>

        {/* Campos do formulário */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Nome</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>
        <div className="mb-4">
  <label className="block text-sm font-medium mb-1">Cargo</label>
  <select
    value={cargo}
    onChange={(e) => setCargo(e.target.value)}
    className="w-full px-3 py-2 border rounded-lg"
  >
    <option value="">Selecione um cargo</option>
    <option value="Vendedor">Vendedor</option>
    <option value="Estoquista">Estoquista</option>
    <option value="Motorista">Motorista</option>
    <option value="Gerente">Gerente</option>
    <option value="Auxiliar Administrativo">Auxiliar Administrativo</option>
    <option value="Assistente Financeiro">Assistente Financeiro</option>
    <option value="Analista de TI">Analista de TI</option>
    <option value="Desenvolvedor">Desenvolvedor</option>
    <option value="Designer">Designer</option>
    <option value="Diretor">Diretor</option>
    <option value="CEO">CEO</option>
    <option value="CFO">CFO</option>
    <option value="CTO">CTO</option>
    <option value="RH">RH</option>
    <option value="Analista de Marketing">Analista de Marketing</option>
    <option value="Supervisor de Logística">Supervisor de Logística</option>
    <option value="Auxiliar de Limpeza">Auxiliar de Limpeza</option>
    <option value="Recepcionista">Recepcionista</option>
    <option value="Comprador">Comprador</option>
    <option value="Atendente">Atendente</option>
    <option value="Consultor Comercial">Consultor Comercial</option>
    <option value="Gestor de Projetos">Gestor de Projetos</option>
    <option value="Técnico de Suporte">Técnico de Suporte</option>
    <option value="Analista de Dados">Analista de Dados</option>
    <option value="Estagiário">Estagiário</option>
  </select>
</div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Senha</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
          />
        </div>
        <div className="mb-4 flex gap-2">
          <label className="block text-sm font-medium mb-1">
            Receber Alerta de pagamento no email
          </label>
          <input
            type="checkbox"
            checked={paymentAlert}
            onChange={handlepaymentAlertChange}
            className="h-4 w-4"
          />{" "}
        </div>

        {/* Permissões */}
         <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Permissões</label>
          <div className="grid grid-cols-4 gap-4">
            <label>
              <input
                type="checkbox"
                checked={!!permissions.user?.view || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    user: { ...prev.user, view: !prev.user.view },
                  }))
                }
              />{" "}
              Ver Usuário
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.user?.create || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    user: { ...prev.user, create: !prev.user.create },
                  }))
                }
              />{" "}
              Criar Usuário
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.user?.edit || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    user: { ...prev.user, edit: !prev.user.edit },
                  }))
                }
              />{" "}
              Editar Usuário
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.user?.delete || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    user: { ...prev.user, delete: !prev.user.delete },
                  }))
                }
              />{" "}
              Excluir Usuário
            </label>
            {/* Adicione mais permissões para produtos e pedidos conforme necessário */}
          </div>
          <div className="grid grid-cols-4 gap-4">
            <label>
              <input
                type="checkbox"
                checked={!!permissions.product?.view || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    product: { ...prev.product, view: !prev.product.view },
                  }))
                }
              />{" "}
              Ver products
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.product?.create || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    product: { ...prev.product, create: !prev.product.create },
                  }))
                }
              />{" "}
              Criar products
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.product?.edit || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    product: { ...prev.product, edit: !prev.product.edit },
                  }))
                }
              />{" "}
              Editar products
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.product?.delete || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    product: { ...prev.product, delete: !prev.product.delete },
                  }))
                }
              />{" "}
              Excluir products
            </label>
            {/* Adicione mais permissões para produtos e pedidos conforme necessário */}
          </div>
          <div className="grid grid-cols-4 gap-4">
            <label>
              <input
                type="checkbox"
                checked={!!permissions.order?.view || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    order: { ...prev.order, view: !prev.order.view },
                  }))
                }
              />{" "}
              Ver Pedidos
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.order?.create || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    order: { ...prev.order, create: !prev.order.create },
                  }))
                }
              />{" "}
              Criar Pedidos
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.order?.edit || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    order: { ...prev.order, edit: !prev.order.edit },
                  }))
                }
              />{" "}
              Editar Pedidos
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.order?.delete || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    order: { ...prev.order, delete: !prev.order.delete },
                  }))
                }
              />{" "}
              Excluir Pedidos
            </label>
            </div>
          <div className="grid grid-cols-4 gap-4">
            <label>
              <input
                type="checkbox"
                checked={!!permissions.delivery?.view || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    delivery: { ...prev.delivery, view: !prev.delivery.view },
                  }))
                }
              />{" "}
              Ver Entregas
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.delivery?.create || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    delivery: { ...prev.delivery, create: !prev.delivery.create },
                  }))
                }
              />{" "}
              Criar Entregas
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.delivery?.edit || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    delivery: { ...prev.delivery, edit: !prev.delivery.edit },
                  }))
                }
              />{" "}
              Editar Entregas
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.delivery?.delete || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    delivery: { ...prev.delivery, delete: !prev.delivery.delete },
                  }))
                }
              />{" "}
              Excluir Entregas
            </label>
            </div>
          <div className="grid grid-cols-4 gap-4">
            <label>
              <input
                type="checkbox"
                checked={!!permissions.route?.view || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    route: { ...prev.route, view: !prev.route.view },
                  }))
                }
              />{" "}
              Ver Rotas
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.route?.create || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    route: { ...prev.route, create: !prev.route.create },
                  }))
                }
              />{" "}
              Criar Rotas
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.route?.edit || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    route: { ...prev.route, edit: !prev.route.edit },
                  }))
                }
              />{" "}
              Editar Rotas
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.route?.delete || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    route: { ...prev.route, delete: !prev.route.delete },
                  }))
                }
              />{" "}
              Excluir Rotas
            </label>
            </div>
          <div className="grid grid-cols-4 gap-4">
            <label>
              <input
                type="checkbox"
                checked={!!permissions.client?.view || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    client: { ...prev.client, view: !prev.client.view },
                  }))
                }
              />{" "}
              Ver Clientes
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.client?.create || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    client: { ...prev.client, create: !prev.client.create },
                  }))
                }
              />{" "}
              Criar Clientes
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.client?.edit || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    client: { ...prev.client, edit: !prev.client.edit },
                  }))
                }
              />{" "}
              Editar Clientes
            </label>
            <label>
              <input
                type="checkbox"
                checked={!!permissions.client?.delete || false}
                onChange={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    client: { ...prev.client, delete: !prev.client.delete },
                  }))
                }
              />{" "}
              Excluir Clientes
            </label>
            </div>

        </div>

        {/* Botões */}
        <div className="flex gap-4 mt-6">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
          >
            Fechar
          </button>
          <button
            onClick={edit_user}
            className="w-full px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalEditUsers;