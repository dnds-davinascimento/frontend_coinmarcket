"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "@/app/context/LoaderContext";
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



interface User {
  _id: string;
  name: string;
  email: string;
  password: string;
  paymentAlert:boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}


const ModalEditAdmin: React.FC<ModalProps> = ({ isOpen, onClose, user_id }) => {
  
  const { headers } = useAuthHeaders(); // Pega o config com os headers
  const { setLoading } = useLoading();
    const config = useAuthHeaders();

  // Estados para os dados do usuário
  const [nome, setNome] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [paymentAlert, setPaymentAlert] = useState<boolean>(false);
  const [typeUser, setTypeUser] = useState<string>("");

  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }
    // Função para buscar os usuários da API
    const fetchUser = async (user_id:string) => {
      const isAdmin = localStorage.getItem("isAdmin") === "true";
      setTypeUser(isAdmin ? "Admin" : "User");

      let rotaprofile = "";
      
      if (isAdmin) {
        rotaprofile = "AdminById";
      } else {
        rotaprofile = "UserById";
      }
      setLoading(true);
     
      const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/${rotaprofile}/${user_id}`;
  
      try {
        const response = await axios.get<User>(url, { headers, withCredentials: true });
        if(response){
          
          setNome(response.data.name)
          setEmail(response.data.email)
          setPaymentAlert(response.data.paymentAlert)
        }
        
      } catch (error) {
      
  
        // Verifica se o erro possui uma resposta com a mensagem específica do backend
        if (isResponseError(error)) {
          Swal.fire({
            icon: "error",
  
            text: error.response?.data?.msg || "Erro desconhecido",
          });
        }
      }finally{
        setLoading(false)
      }
    };
  
    useEffect(() => {
      if (config.headers && user_id) {
        fetchUser(user_id); // Busca os usuários quando o componente é montado
      }
    }, [config,user_id]);
  // Função para lidar com a criação de usuário
  const edit_user = async () => {
    setLoading(true); // Inicia o carregamento
 
   
      const isAdmin = localStorage.getItem("isAdmin") === "true";

      let rotaprofile = "";
      
      if (isAdmin) {
        rotaprofile = "updateAdminById";
      } else {
        rotaprofile = "editOwnUser";
      }
    const body = {
      name: nome,
      email: email,
      password: password,
      paymentAlert,
      
    };

    // Envia os dados do novo usuário para o backend usando Axios
    try {
      const response = await axios.put(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/${rotaprofile}/${user_id}`,
        body,
        { headers ,withCredentials: true}
      );
      console.log(response)
      if (response.status === 201) {
        Swal.fire({
          icon: "success",
          title: "Usuário atualizado com sucesso!",
         
        });
        fetchUser(user_id)
        onClose()
      }
    } catch (error) {
     

      // Verifica se o erro possui uma resposta com a mensagem específica do backend
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",

          text: error.response?.data?.msg || "Erro desconhecido",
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
        <h2 className="text-xl font-bold mb-4">Editar Perfil</h2>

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
        { typeUser === "Admin" && (
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">
            Alertar pagamento
            </label>
            <input
            type="checkbox"
            checked={paymentAlert}
            onChange={handlepaymentAlertChange}
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <span className="ml-2 text-sm text-gray-600">
            Ativar alerta de pagamento
          </span>
        </div>
        )}  


            

       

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

export default ModalEditAdmin;
