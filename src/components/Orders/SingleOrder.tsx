import React, { useState } from "react";
import OrderActions from "./OrderActions";
import OrderModal from "./OrderModal";

interface SingleOrderProps {
  orderItem: {
    id: string;
    order: string;
    date: string;
    title: string;
    total: string;
    itemsCount?: number;
    status_venda: string; // Adicionando status_venda para compatibilidade com o modal
  };
  smallView: boolean;
}

const SingleOrder = ({ orderItem, smallView }: SingleOrderProps) => {
  const [showDetails, setShowDetails] = useState(false);
  const [showEdit, setShowEdit] = useState(false);

  const toggleDetails = () => setShowDetails(!showDetails);
  const toggleEdit = () => setShowEdit(!showEdit);
  const toggleModal = (status: boolean) => {
    setShowDetails(status);
    setShowEdit(status);
  };
  const formatStatus = (status) =>
    status
      .replaceAll("_", " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());

  return (
    <>
      {!smallView && (
        <div className="items-center justify-between border-t border-gray-3 py-5 px-7.5 hidden md:flex">
          <div className="min-w-[111px]">
            <p className="text-custom-sm text-red">{orderItem.order}</p>
          </div>
          <div className="min-w-[175px]">
            <p className="text-custom-sm text-dark">{orderItem.date}</p>
          </div>
          <div className="min-w-[128px]">
            <p
              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${orderItem.status_venda === "em análise" ? "bg-yellow-100 text-yellow-800" :
                orderItem.status_venda === "aprovado_para_pagamento" ? "bg-blue-100 text-blue-800" :
                  orderItem.status_venda === "aguardando_pagamento" ? "bg-orange-100 text-orange-800" :
                    orderItem.status_venda === "pagamento_em_análise" ? "bg-purple-100 text-purple-800" :
                      orderItem.status_venda === "pagamento_aprovado" ? "bg-green-100 text-green-800" :
                        orderItem.status_venda === "pedido_separado" ? "bg-indigo-100 text-indigo-800" :
                          orderItem.status_venda === "pedido_entregue" ? "bg-teal-100 text-teal-800" :
                            orderItem.status_venda === "recebido_pelo_cliente" ? "bg-green-200 text-green-900" :
                              "bg-gray-100 text-gray-800"
                }`}
            >
              {formatStatus(orderItem.status_venda)}
            </p>
          </div>
          <div className="min-w-[213px]">
            <p className="text-custom-sm text-dark">{orderItem.title}</p>
            {orderItem.itemsCount && (
              <p className="text-xs text-gray-500">{orderItem.itemsCount} itens</p>
            )}
          </div>
          <div className="min-w-[113px]">
            <p className="text-custom-sm text-dark">R$ {orderItem.total}</p>
          </div>
          <div className="flex gap-5 items-center">
            <OrderActions toggleDetails={toggleDetails} toggleEdit={toggleEdit} />
          </div>
        </div>
      )}

      {smallView && (
        <div className="block md:hidden py-4.5 px-7.5 border-t border-gray-3">
          <div className="mb-2">
            <p className="text-custom-sm text-dark">
              <span className="font-bold pr-2">Pedido:</span> {orderItem.order}
            </p>
          </div>
          <div className="mb-2">
            <p className="text-custom-sm text-dark">
              <span className="font-bold pr-2">Data:</span> {orderItem.date}
            </p>
          </div>
          <div className="mb-2">
            <p className="text-custom-sm text-dark">
              <span className="font-bold pr-2">Status:</span>
              <span
                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${orderItem.status_venda === "em análise" ? "bg-yellow-100 text-yellow-800" :
                  orderItem.status_venda === "aprovado_para_pagamento" ? "bg-blue-100 text-blue-800" :
                    orderItem.status_venda === "aguardando_pagamento" ? "bg-orange-100 text-orange-800" :
                      orderItem.status_venda === "pagamento_em_análise" ? "bg-purple-100 text-purple-800" :
                        orderItem.status_venda === "pagamento_aprovado" ? "bg-green-100 text-green-800" :
                          orderItem.status_venda === "pedido_separado" ? "bg-indigo-100 text-indigo-800" :
                            orderItem.status_venda === "pedido_entregue" ? "bg-teal-100 text-teal-800" :
                              orderItem.status_venda === "recebido_pelo_cliente" ? "bg-green-200 text-green-900" :
                                "bg-gray-100 text-gray-800"
                  }`}
              >
                {formatStatus(orderItem.status_venda)}
              </span>
            </p>
          </div>
          <div className="mb-2">
            <p className="text-custom-sm text-dark">
              <span className="font-bold pr-2">Produto:</span> {orderItem.title}
            </p>
            {orderItem.itemsCount && (
              <p className="text-xs text-gray-500 ml-4">{orderItem.itemsCount} itens</p>
            )}
          </div>
          <div className="mb-2">
            <p className="text-custom-sm text-dark">
              <span className="font-bold pr-2">Total:</span> R$ {orderItem.total}
            </p>
          </div>
          <div className="mb-2">
            <p className="text-custom-sm text-dark flex items-center">
              <span className="font-bold pr-2">Ações:</span>
              <OrderActions toggleDetails={toggleDetails} toggleEdit={toggleEdit} />
            </p>
          </div>
        </div>
      )}

      <OrderModal
        showDetails={showDetails}
        showEdit={showEdit}
        toggleModal={toggleModal}
        orderId={orderItem.id} // Passa apenas o ID para o modal buscar os detalhes completos
      />
    </>
  );
};

export default SingleOrder;