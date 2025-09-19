"use client";
import React, { useState, useEffect, useCallback } from "react";
import { selectTotalPrice } from "@/redux/features/cart-slice";
import { useAppSelector } from "@/redux/store";
import { formatarValor } from "@/utils/formatarValor";
import { useSelector } from "react-redux";
import { cartService } from "@/services/cartService";
import Swal from 'sweetalert2';
import { clearCart } from '@/redux/features/cart-slice';
import { useDispatch } from 'react-redux';
import { useRouter } from 'next/navigation'; // Adicione esta importação
import { ResponseError } from "@/types/responseError";
import { useLoading } from "@/app/context/LoaderContext";
import axios from "axios";
import { useAuthHeaders } from "@/app/hooks/useAuthHeaders";
interface User {
  _id: string;
  name: string;
  email: string;
  permissions: {
    user: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    product: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
    order: {
      view: boolean;
      create: boolean;
      edit: boolean;
      delete: boolean;
    };
  };
}
const OrderSummary = () => {
  const { headers } = useAuthHeaders();
  const { setLoading } = useLoading();
  const router = useRouter();
  const dispatch = useDispatch();
  const cartItems = useAppSelector((state) => state.cartReducer.items);
  const { statusCustomer } = useAppSelector((state) => state.userReducer);
  const totalPrice = useSelector(selectTotalPrice);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const MINIMUM_ORDER_VALUE = 2000; // Valor mínimo de 2 mil reais
  const [users, setUsers] = useState<User[]>([]);
  const [vendedorSelecionado, setVendedorSelecionado] = useState<{ nome: string, id: string } | null>(null);

  function isResponseError(error: unknown): error is ResponseError {
    return (
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      typeof (error as ResponseError).response?.data?.msg === "string"
    );
  }
const fetchUsers = useCallback(async () => {
  setLoading(true);
  const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/get_user_store`;

  try {
    const response = await axios.get(url, { headers, withCredentials: true });
    setUsers(response.data);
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
}, [headers, setLoading]);

useEffect(() => {
  if (headers) fetchUsers();
}, [headers, fetchUsers]);


  const handleSubmitOrder = async () => {
    if (isSubmitting) return; // trava a função se já tiver enviando
    /* se o Customer estiver com stattus em análise mostrar alerte que ele precisa esperar o cadastro dele ficar aprovado */
    if (statusCustomer === 'em análise') {
      await Swal.fire({
        title: 'Cadastro em análise',
        text: 'Seu cadastro está em análise. Por favor, aguarde a aprovação antes de fazer pedidos.',
        icon: 'warning',
        confirmButtonText: 'Entendi',
        customClass: {
          confirmButton: 'bg-blue-500 text-white',
        },
      });
      return; // Impede o envio do pedido
    }
    if (totalPrice < MINIMUM_ORDER_VALUE) {
      await Swal.fire({
        title: 'Valor mínimo não atingido',
        text: `O valor mínimo para pedido é de R$ ${formatarValor(MINIMUM_ORDER_VALUE)}. Seu pedido atual é de R$ ${formatarValor(totalPrice)}.`,
        icon: 'warning',
        confirmButtonText: 'Entendi',
        customClass: {
          confirmButton: 'bg-blue-500 text-white',
        },
      });
      return; // Impede o envio do pedido
    }
    try {
      // Transformar os itens do carrinho no formato esperado pela API
      const produtos = cartItems.map(item => ({
        _id: item.id,
        nome: item.title,
        quantidade: item.quantity,
        un: 'un', // Você pode precisar ajustar isso
        preco_de_venda: Number(item.price.toFixed(2)),
        desconto: Number(item.discountedPrice.toFixed(2)),
        precoTotal: Number((item.price * item.quantity).toFixed(2)),
        estoque: 100, // Você pode precisar ajustar isso ou obter do item
        produto_servico: false, // Ajuste conforme necessário
        imgs: item.imgs || [], // Imagens do produto
      }));
      // Dados do emitente (empresa) - você pode querer obtê-los de outro lugar
      const orderData = {
        produtos,
        valorTotal: Number(totalPrice.toFixed(2)),
        valor_de_Desconto: cartItems.reduce((acc, item) =>
          acc + ((item.price - item.discountedPrice) * item.quantity), 0),
        ItensTotal: cartItems.length,
        vendedor: vendedorSelecionado ? {
          nome: vendedorSelecionado.nome,
          id: vendedorSelecionado.id
        } : null,
      };
      const response = await cartService.createOrder(orderData);
      dispatch(clearCart());

      // Mostra mensagem de sucesso
      await Swal.fire({
        title: 'Pedido criado com sucesso!',
        text: 'Você será redirecionado para seus pedidos.',
        icon: 'success',
        confirmButtonText: 'OK',
        customClass: {
          confirmButton: 'bg-blue-500 text-white',
        },
      });

      // Redireciona para my-account
      router.push('/my-account');

    } catch (error) {
      if (isResponseError(error)) {
        Swal.fire({
          icon: "error",
          text: error.response?.data?.msg || "Erro ao carregar categorias",
          customClass: {
            confirmButton: "bg-red-500 text-white",
          },
        });
      }

    } finally {

    }
  };
  return (
    <div className="flex flex-col lg:flex-row gap-7.5 xl:gap-11 mt-9">
      <div className="lg:max-w-[670px] w-full">

        <div className="bg-white shadow-1 rounded-[10px]">
          <div className="border-b border-gray-3 py-5 px-4 sm:px-5.5">
            <h3 className="text-lg font-medium text-gray-800">
              Selecione o vendedor que fez sua indicação
            </h3>
          </div>

          <div className="py-8 px-4 sm:px-8.5">
            <div className="flex flex-wrap gap-4 xl:gap-5.5">
              <div className="max-w-[426px] w-full">
                <select
                  name="vendedor"
                  id="vendedor"
                  className="rounded-md border border-gray-3 bg-gray-1 text-dark-5 w-full py-2.5 px-5 outline-none duration-200 focus:border-transparent focus:shadow-input focus:ring-2 focus:ring-blue/20"
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const vendedor = users.find((user) => user._id === selectedId);
                    if (vendedor) {
                      setVendedorSelecionado({ nome: vendedor.name, id: vendedor._id });
                    } else {
                      setVendedorSelecionado(null);
                    }
                  }}
                >
                  <option value="">Selecione um vendedor</option>
                  {users.map((vendedor) => (
                    <option key={vendedor._id} value={vendedor._id}>
                      {vendedor.name}
                    </option>
                  ))}
                </select>

              </div>
            </div>
          </div>
        </div>

      </div>
      <div className="lg:max-w-[455px] w-full">
        {/* <!-- order list box --> */}
        <div className="bg-white shadow-1 rounded-[10px]">
          <div className="border-b border-gray-3 py-5 px-4 sm:px-8.5">
            <h3 className="font-medium text-xl text-dark">Resumo do pedido</h3>
          </div>

          <div className="pt-2.5 pb-8.5 px-4 sm:px-8.5">
            {/* <!-- title --> */}
            <div className="flex items-center justify-between py-5 border-b border-gray-3">
              <div>
                <h4 className="font-medium text-dark">Produto</h4>
              </div>
              <div>
                <h4 className="font-medium text-dark text-right">Subtotal</h4>
              </div>
            </div>

            {/* <!-- product item --> */}
            {cartItems.map((item, key) => (
              <div key={key} className="flex items-center justify-between py-5 border-b border-gray-3">
                <div>
                  <p className="text-dark">{item.title}</p>
                </div>
                <div>
                  <p className="text-dark text-right">
                    R${formatarValor(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}

            {/* <!-- total --> */}
            <div className="flex items-center justify-between pt-5">
              <div>
                <p className="font-medium text-lg text-dark">Total</p>
              </div>
              <div>
                <p className="font-medium text-lg text-dark text-right">
                  R${formatarValor(totalPrice)}
                </p>
              </div>
            </div>

            {/* <!-- checkout button --> */}
            <button
              onClick={handleSubmitOrder}
              disabled={isSubmitting || cartItems.length === 0}
              className={`w-full flex justify-center font-medium text-white bg-blue py-3 px-6 rounded-md ease-out duration-200 hover:bg-blue-dark mt-7.5 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
                } ${cartItems.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
                }`}
            >
              {isSubmitting ? 'Enviando...' : 'Enviar para análise'}
            </button>
          </div>
        </div>
      </div>
    </div>

  );
};

export default OrderSummary;
