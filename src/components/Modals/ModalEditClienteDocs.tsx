"use client";

import { useEffect, useState, ChangeEvent } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { IoIosAttach } from "react-icons/io";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useLoading } from "../../app/context/LoaderContext";
import { uploadFileToS3 } from "@/services/s3Service";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerId: string;
}

type TipoDocumento = "rg" | "cnh";
type DocumentoChave =
  | "rg_frente"
  | "rg_verso"
  | "cnh_frente"
  | "cnh_verso"
  | "comprovante_residencia"
  | "contrato_social";

const ModalEditDocsCustomer: React.FC<ModalProps> = ({ isOpen, onClose, customerId }) => {
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();
  const [idDocs, setIdDocs] = useState<string>("");
  const [tipoDoc, setTipoDoc] = useState<TipoDocumento>("rg");
  const [statusDocs, setStatusDocs] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [type, setType] = useState<"person" | "company">("person"); // Supondo que você vai preencher isso via API

  const [docs, setDocs] = useState<Record<DocumentoChave, File | string | null>>({
    rg_frente: null,
    rg_verso: null,
    cnh_frente: null,
    cnh_verso: null,
    comprovante_residencia: null,
    contrato_social: null,
  });

  const handleFileChange = (key: DocumentoChave) => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setDocs(prev => ({ ...prev, [key]: file }));
  };

  const fetchDocuments = async (id: string) => {
    try {
      const { data } = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/getDocumentosCustomersById/${id}`,
        { headers }
      );
      console.log("Dados dos documentos:", data);

      if (data) {
        setIdDocs(data?._id || "");
        setTipoDoc(data?.rg_frente ? "rg" : "cnh");
        setStatusDocs(data?.status || "");
        setDocs({
          rg_frente: data?.rg_frente?.url || null,
          rg_verso: data?.rg_verso?.url || null,
          cnh_frente: data?.cnh_frente?.url || null,
          cnh_verso: data?.cnh_verso?.url || null,
          comprovante_residencia: data?.comprovante_residencia?.url || null,
          contrato_social: data?.contrato_social?.url || null,
        });
        setType(data?.type || "person");
      }
    } catch (error) {
      console.error("Erro ao buscar documentos:", error);
    }
  };

  useEffect(() => {
    if (isOpen && customerId) fetchDocuments(customerId);
  }, [isOpen, customerId]);

  const renderUploadBox = (
    label: string,
    key: DocumentoChave
  ) => {
    const file = docs[key];
    const isFile = file instanceof File;
    const isString = typeof file === "string";

    return (
      <div className="flex flex-col items-center gap-1 relative">
        <label
          htmlFor={key}
          className={`cursor-pointer flex flex-col items-center justify-center w-28 h-28 border-2 border-dashed rounded-lg hover:bg-gray-100 transition-colors text-center ${file ? "border-green-500 bg-green-50" : "border-gray-400"
            }`}
        >
          {isFile || isString ? (
            <img
              src={isFile ? URL.createObjectURL(file) : (file as string)}
              alt="documento"
              className="w-full h-full object-cover rounded-lg"
            />
          ) : (
            <>
              <IoIosAttach className="text-3xl text-gray-500" />
              <span className="text-xs text-gray-600 mt-1">{label}</span>
            </>
          )}

          <input
            id={key}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange(key)}
          />
        </label>

        {file && (
          <span className="absolute bottom-[-18px] text-xs text-green-600">
            ✅ Enviado
          </span>
        )}
      </div>
    );
  };

  const handleSubmitDocs = async () => {
    try {
      if (type === "company" && !docs.contrato_social) {
        setError("Contrato social é obrigatório para empresas");
        return;
      }

      const docObrigatorio =
        docs.comprovante_residencia &&
        (tipoDoc === "rg"
          ? docs.rg_frente && docs.rg_verso
          : docs.cnh_frente && docs.cnh_verso);

      if (!docObrigatorio) {
        setError("⚠️ Preencha todos os documentos antes de enviar.");
        return;
      }

      setError("");
      setLoading(true);
      setIsLoading(true);

      const uploads: Record<string, string | null> = {};
      for (const [key, value] of Object.entries(docs)) {
        if (value instanceof File) {
          const uploadResult = await uploadFileToS3(value, "documentos");
          uploads[key] = typeof uploadResult === "string" ? uploadResult : uploadResult?.url ?? null;
        } else {
          uploads[key] = value;
        }
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/saveDocumentosCustomers`,
        uploads,
        { headers }
      );

      Swal.fire({
        icon: response.status === 200 ? "success" : "error",
        title: response.status === 200 ? "Documentos enviados com sucesso!" : "Erro ao enviar documentos",
        text: response.data?.msg || "Tente novamente mais tarde.",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn-primary" },
      });

    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Erro",
        text: "Ocorreu um erro ao enviar os documentos. Tente novamente mais tarde.",
        confirmButtonText: "OK",
        customClass: { confirmButton: "btn-primary" },
      });
    } finally {
      setLoading(false);
      setIsLoading(false);
    }
  };
   const handleApproveFailDocsCustomers = async (status: string) => {
    if (!customerId) {
      Swal.fire({ icon: "error", text: "ID do cliente não encontrado", customClass: { confirmButton: "bg-red text-white" } });
      return;
    }
    if (!idDocs){
      Swal.fire({ icon: "error", text: "documento não encontrado", customClass: { confirmButton: "bg-red text-white" } });
      return;
    }
    setLoading(true);
    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/approveDocsCustomerStatus/${idDocs}?status=${status}`,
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-60">
      <div className="bg-white p-6 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Editar Docs Cliente</h2>
        <div className={`xl:max-w-[770px] w-full bg-white rounded-xl shadow-1 ${isOpen ? "flex" : "hidden"}`}>

          <div className="flex flex-col gap-6 w-full p-6">
            {!statusDocs && (
              <div className="flex gap-4">
                <button
                  type="button"
                  className={`border px-4 py-2 rounded ${tipoDoc === "rg" ? "bg-blue text-white" : "bg-white hover:bg-gray-100"}`}
                  onClick={() => setTipoDoc("rg")}
                >
                  Usar RG
                </button>
                <button
                  type="button"
                  className={`border px-4 py-2 rounded ${tipoDoc === "cnh" ? "bg-blue text-white" : "bg-white hover:bg-gray-100"}`}
                  onClick={() => setTipoDoc("cnh")}
                >
                  Usar CNH
                </button>
              </div>
            )}

            {!statusDocs ? (
                  <div className="mb-6">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold bg-yellow text-red-800`}>
                { "pendente"}
              </span>
            </div>
            ) : (
              <div className="mb-6">
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusDocs === "aprovado" ? "bg-green text-white" : "bg-red text-white"}`}>
                  {statusDocs}
                </span>
              </div>


            )}
        

            <div className="flex flex-wrap gap-4">
              {tipoDoc === "rg" && (
                <>
                  {renderUploadBox("RG (Frente)", "rg_frente")}
                  {renderUploadBox("RG (Verso)", "rg_verso")}
                </>
              )}
              {tipoDoc === "cnh" && (
                <>
                  {renderUploadBox("CNH (Frente)", "cnh_frente")}
                  {renderUploadBox("CNH (Verso)", "cnh_verso")}
                </>
              )}
              {renderUploadBox("Comprovante de Endereço", "comprovante_residencia")}
              {type === "company" && renderUploadBox("Contrato Social", "contrato_social")}
            </div>

            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

            {!statusDocs && (
              <button
                onClick={handleSubmitDocs}
                className="mt-4 bg-blue text-white px-6 py-2 rounded hover:bg-blue-600 transition"
                disabled={isLoading}
              >
                {isLoading ? "Enviando..." : "Enviar Documentos"}
              </button>
            )}
          {idDocs && (
              <div className="flex flex-wrap gap-4 mb-6">

              {/* Botões de ação para aprovar/reprovar */}
              <button
                className="px-4 py-2 bg-green text-white rounded-lg font-semibold hover:bg-green transition"
                onClick={() => handleApproveFailDocsCustomers("aprovado")}
                disabled={statusDocs === "aprovado"}
              >
                Aprovar
              </button>
              <button
                className="px-4 py-2 bg-red text-white rounded-lg font-semibold hover:bg-red transition"
                onClick={() => handleApproveFailDocsCustomers("reprovado")}
                disabled={statusDocs === "reprovado"}
              >
                Reprovar
              </button>

            </div>
            )}
            <button
              onClick={onClose}
              className="mt-4 bg-gray-200 text-gray-800 px-6 py-2 rounded hover:bg-gray-300 transition"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default ModalEditDocsCustomer;
