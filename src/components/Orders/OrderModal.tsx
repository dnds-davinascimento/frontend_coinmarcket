import React, { useEffect, useState } from 'react';
import OrderDetails from './OrderDetails';
import { cartService } from '@/services/cartService';

interface OrderModalProps {
  showDetails: boolean;
  showEdit: boolean;
  toggleModal: (status: boolean) => void;
  orderId: string;
}

const OrderModal = ({ showDetails, showEdit, toggleModal, orderId }: OrderModalProps) => {
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (showDetails && orderId) {
      const fetchOrderDetails = async () => {
        setLoading(true);
        try {
          const response = await cartService.getOrderDetails(orderId);
          setOrderDetails(response);
        } catch (error) {
          console.error('Failed to fetch order details:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchOrderDetails();
    }
  }, [showDetails, orderId]);

  if (!showDetails && !showEdit) return null;

  return (
    <div className="fixed inset-0 bg-[#000] bg-opacity-50 flex items-center justify-center  p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[60vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              {showDetails ? 'Detalhes do Pedido' : 'Editar Pedido'}
            </h2>
            {/* Botão de fechar posicionado absolutamente */}
        <button 
          onClick={() => toggleModal(false)}
          className=" text-[#000] hover:text-gray text-2xl font-bold z-5000000"
          aria-label="Fechar modal"
        >
          &times;
        </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <p>Carregando detalhes do pedido...</p>
            </div>
          ) : showDetails && orderDetails ? (
            <OrderDetails order={orderDetails} />
          ) : (
            <div>Formulário de edição aqui</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderModal;