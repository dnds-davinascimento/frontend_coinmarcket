"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import Swal from "sweetalert2";
import { IoTrashBinOutline } from "react-icons/io5";
import { IoIosAttach } from "react-icons/io";
import Image from "next/image";
import ModalEditClienteDocs from "./ModalEditClienteDocs";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerId: string;
}

const ModalEditCustomer: React.FC<ModalProps> = ({ isOpen, onClose, customerId }) => {
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();


  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [status, setStatus] = useState("");
  const [rg, setRg] = useState("");
  const [logradouro, setLogradouro] = useState("");
  const [numero, setNumero] = useState("");
  const [complemento, setComplemento] = useState("");
  const [bairro, setBairro] = useState("");
  const [cep, setCep] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [Thumbnail, setThumbnail] = useState<{ url?: string; key?: string }>({});
  const [ThumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  const [showDocsModal, setShowDocsModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const fetchCustomer = useCallback(async (id: string) => {
  setLoading(true);
  try {
    const res = await axios.get(`${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getCustomerById/${id}`, {
      headers,
      withCredentials: true,
    });

    const data = res.data;
    setName(data.name || "");
    setEmail(data.email || "");
    setPhone(data.phone || "");
    setCpfCnpj(data.cpf_cnpj || "");
    setRg(data.rg || "");
    setStatus(data.status || "");
    setThumbnail(data.thumbnail || {});

    const endereco = data.endereco?.[0];
    if (endereco) {
      setLogradouro(endereco.logradouro || "");
      setNumero(endereco.numero || "");
      setComplemento(endereco.complemento || "");
      setBairro(endereco.bairro || "");
      setCep(endereco.cep || "");
      setCidade(endereco.descricaoCidade || "");
      setEstado(endereco.estado || "");
    }
    setThumbnail(data.thumbnail || {});
    setThumbnailPreview(data.thumbnail?.url || null);
  } catch (err: any) {
    Swal.fire({ icon: "error", text: err?.response?.data?.msg || "Erro ao buscar cliente" });
  } finally {
    setLoading(false);
  }
}, [headers, setLoading]);  // coloque aqui as dependências certas

// Depois o useEffect fica assim:
useEffect(() => {
  if (isOpen && customerId) fetchCustomer(customerId);
}, [isOpen, customerId, fetchCustomer]);


  const editCustomer = async () => {
    setLoading(true);
    try {
      await axios.put(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/customer/${customerId}`,
        {
          name,
          email,
          phone,
          cpf_cnpj: cpfCnpj,
          rg,
          endereco: [
            {
              logradouro,
              numero,
              complemento,
              bairro,
              cep,
              descricaoCidade: cidade,
              estado,
            },
          ],
        },
        {
          headers,
          withCredentials: true,
        }
      );

      Swal.fire({ icon: "success", title: "Cliente atualizado!" });
      onClose();
    } catch (err: any) {
      Swal.fire({ icon: "error", text: err?.response?.data?.msg || "Erro ao atualizar cliente" });
    } finally {
      setLoading(false);
    }
  };


  if (!isOpen) return null; // ✅ Agora está no lugar certo


  const handleOpenDocsModal = (id: string) => {
    setSelectedCustomerId(id);
    setShowDocsModal(true);

  };

  const handleCloseDocsModal = () => {
    setSelectedCustomerId(null);
    setShowDocsModal(false);
  };




  const handleApproveFailCustomers = async (status: string) => {
    console.log("Aprovar/Reprovar cliente:", status);
    setLoading(true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/approveCustomerStatus/${customerId}?status=${status}`,
        {},
        {
          headers,
          withCredentials: true,
        }
      );
      Swal.fire({ icon: "success", title: "Cliente aprovado!",customClass: { confirmButton: "bg-green text-white" } });
      onClose();
    } catch (err: any) {
      Swal.fire({ icon: "error", text: err?.response?.data?.msg || "Erro ao aprovar cliente", customClass: { confirmButton: "bg-red text-white" } });
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
      <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Editar Cliente</h2>
        {/* divs para manipular status para aprovar caastro do clinte  */}

        {/* Status do cadastro do cliente */}
        <div className="flex flex-wrap gap-4 mb-6">

          {/* Botões de ação para aprovar/reprovar */}
          <button
            className="px-4 py-2 bg-green text-white rounded-lg font-semibold hover:bg-green transition"
            onClick={() => handleApproveFailCustomers("aprovado")}
            //
            disabled={status === "aprovado"} // Desabilita se já aprovado

          >
            Aprovar
          </button>
          <button
            className="px-4 py-2 bg-red text-white rounded-lg font-semibold hover:bg-red transition"
            onClick={() => handleApproveFailCustomers("reprovado")}
            disabled={status === "reprovado"} // Desabilita se já reprovado
          >
            Reprovar
          </button>
          <button
            className="px-4 py-2 bg-blue text-white rounded-lg font-semibold hover:bg-blue transition"
            onClick={() => handleOpenDocsModal(customerId)}
          >
            Ver Documentos
          </button>
        </div>

        <div className="flex flex-wrap gap-4 mb-6">
          {ThumbnailPreview || Thumbnail.url ? (
            <div className="relative group">
              <div className="rounded-lg overflow-hidden w-28 h-28 relative">
                <Image
                  className="object-cover"
                  src={ThumbnailPreview || Thumbnail.url || ""}
                  alt="Preview da Thumbnail"
                  fill
                />
              </div>
              <button
                onClick={() => {
                  setThumbnail({});
                  setThumbnailPreview(null);
                }}
                className="absolute top-1 right-1 bg-red text-black rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <IoTrashBinOutline className="text-lg" color="#000" />
              </button>
            </div>
          ) : (
            <label className="cursor-pointer flex items-center justify-center w-28 h-28 border-2 border-dashed rounded-lg hover:bg-gray-50">
              <div className="text-center">
                <IoIosAttach className="mx-auto text-2xl" />
                <span className="text-xs mt-1">Adicionar Thumbnail</span>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setThumbnailPreview(URL.createObjectURL(file));
                    setThumbnail({}); // limpa a imagem anterior, se tiver
                  }
                }}
                className="hidden"
              />
            </label>
          )}
        </div>
        <div className="flex flex-wrap gap-4 mb-6">
          {/* mostar status do cliente com background difere */}

          <div className="mb-6">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${status === "aprovado" ? "bg-green text-white" : "bg-yellow text-red"}`}>
              {status || "em análise"}
            </span>
          </div>
          {/* mostar tipo do cliente fisica ou juridica com background difere */}

          <div className="mb-6">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${cpfCnpj.length <= 11 ? "bg-green text-white" : "bg-blue text-white"}`}>
              {cpfCnpj.length <= 11 ? "Pessoa Física" : "Pessoa Jurídica"}
            </span>
          </div>

          {/* botão para ver documentos */}


        </div>

        {/* Formulário de edição do cliente */}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="Telefone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="CPF ou CNPJ" value={cpfCnpj} onChange={(e) => setCpfCnpj(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="RG" value={rg} onChange={(e) => setRg(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="Logradouro" value={logradouro} onChange={(e) => setLogradouro(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="Número" value={numero} onChange={(e) => setNumero(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="Complemento" value={complemento} onChange={(e) => setComplemento(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="Bairro" value={bairro} onChange={(e) => setBairro(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="CEP" value={cep} onChange={(e) => setCep(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="Cidade" value={cidade} onChange={(e) => setCidade(e.target.value)} />
          <input className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue placeholder:text-gray" placeholder="Estado" value={estado} onChange={(e) => setEstado(e.target.value)} />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <button
            onClick={onClose}
            className="w-full sm:w-1/2 px-4 py-3 bg-red text-white rounded-lg font-semibold hover:bg-red transition"
          >
            Fechar
          </button>
          <button
            onClick={editCustomer}
            className="w-full sm:w-1/2 px-4 py-3 bg-green text-white rounded-lg font-semibold hover:bg-green transition"
          >
            Salvar
          </button>
          {/* BUTÃO PARA FECHAR MODAL */}



        </div>
      </div>
      <ModalEditClienteDocs
        isOpen={showDocsModal}
        onClose={handleCloseDocsModal}
        customerId={selectedCustomerId || ""}
      />
    </div>
  );
};

export default ModalEditCustomer;
