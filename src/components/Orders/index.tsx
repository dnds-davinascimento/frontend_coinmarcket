import React, { useEffect, useState } from "react";
import SingleOrder from "./SingleOrder";
import { cartService } from "@/services/cartService";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { formatarValor } from "@/utils/formatarValor";

interface IOrder {
  _id: string;
  createdAt: string;
  status_venda: string;
  produtos: {
    nome: string;
    quantidade: number;
    precoTotal: number;
  }[];
  valorTotal: number;
  Numero_da_nota?: number;
}

const Orders = () => {
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await cartService.getByOrderConsumidor();
        
        setOrders(response || []);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        setError("Falha ao carregar pedidos. Tente novamente mais tarde.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <p>Carregando seus pedidos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-9.5 px-4 sm:px-7.5 xl:px-10 text-red-500">
        {error}
      </div>
    );
  }

  return (
    <>
      <div className="w-full overflow-x-auto">
        <div className="min-w-[770px]">
          {/* Cabeçalho da tabela (visão desktop) */}
          {orders.length > 0 && (
            <div className="items-center justify-between py-4.5 px-7.5 hidden md:flex bg-gray-50 rounded-t-lg">
              <div className="min-w-[111px]">
                <p className="text-custom-sm font-medium text-dark">Pedido</p>
              </div>
              <div className="min-w-[175px]">
                <p className="text-custom-sm font-medium text-dark">Data</p>
              </div>
              <div className="min-w-[128px]">
                <p className="text-custom-sm font-medium text-dark">Status</p>
              </div>
              <div className="min-w-[213px]">
                <p className="text-custom-sm font-medium text-dark">Itens</p>
              </div>
              <div className="min-w-[113px]">
                <p className="text-custom-sm font-medium text-dark">Total</p>
              </div>
              <div className="min-w-[113px]">
                <p className="text-custom-sm font-medium text-dark">Ações</p>
              </div>
            </div>
          )}

          {/* Lista de pedidos */}
          {orders.length > 0 ? (
            orders.map((order) => {
              const orderDate = format(new Date(order.createdAt), "dd/MM/yyyy HH:mm");
              
              const mainProduct = order.produtos[0]?.nome || "Produto não especificado";
              const itemsCount = order.produtos.reduce((sum, item) => sum + item.quantidade, 0);

              const orderItem = {

                id: order._id,
                order: order.Numero_da_nota ? `#${order.Numero_da_nota}` : `#${order._id.slice(-6).toUpperCase()}`,
                date: orderDate,
                status_venda: order.status_venda,
                title: `${mainProduct}${order.produtos.length > 1 ? ` + ${order.produtos.length - 1} outros` : ""}`,
                total: formatarValor(order.valorTotal),
                itemsCount,
              };

              return (
                <SingleOrder 
                  key={order._id} 
                  orderItem={orderItem} 
                  smallView={false} 
                />
              );
            })
          ) : (
            <p className="py-9.5 px-4 sm:px-7.5 xl:px-10 text-gray-500">
              Você não possui pedidos ainda!
            </p>
          )}
        </div>

        {/* Visão mobile */}
        {orders.length > 0 &&
          orders.map((order) => {
            const orderDate = format(new Date(order.createdAt), "dd/MM/yyyy HH:mm");
            
            const orderItem = {
              id: order._id,
              order: order.Numero_da_nota ? `#${order.Numero_da_nota}` : `#${order._id.slice(-6).toUpperCase()}`,
              date: orderDate,
              status_venda: order.status_venda,
              title: order.produtos.map(p => p.nome).join(", "),
              total: formatarValor(order.valorTotal),
            };

            return (
              <SingleOrder 
                key={order._id} 
                orderItem={orderItem} 
                smallView={true}
              />
            );
          })}
      </div>
    </>
  );
};

export default Orders;