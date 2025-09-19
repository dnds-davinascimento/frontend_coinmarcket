"use client";
import React from "react";
import { Product } from "@/types/product";
import { useModalContext } from "@/app/context/QuickViewModalContext";
import { updateQuickView } from "@/redux/features/quickView-slice";
import { addItemToCart } from "@/redux/features/cart-slice";
import { addItemToWishlist } from "@/redux/features/wishlist-slice";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import Link from "next/link";
import Image from "next/image";
import { formatarValor } from "@/utils/formatarValor";
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import { cartService } from '@/services/cartService';
import { updateproductDetails } from "@/redux/features/product-details";
import { BsCart3 } from "react-icons/bs";
const SingleGridItem = ({ item }: { item: Product }) => {

  const router = useRouter();
  const { openModal } = useModalContext();

  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.userReducer);
    const { isLoggedIn } = user;
 
  const cartItems = useSelector((state: RootState) => state.cartReducer.items);
  // update the QuickView state
  const handleQuickViewUpdate = () => {
    dispatch(updateQuickView({ ...item }));
  };

  // add to cart
  const handleAddToCart = () => {
   

    const type = localStorage.getItem("type");
    const isAdmin = localStorage.getItem("isAdmin") === "true";
    if (type === "admin" && isAdmin) {
      Swal.fire({
        title: "Acesso Negado",
        text: "Você não pode adicionar produtos ao carrinho como administrador.",
        icon: "error",
        confirmButtonText: "OK",
        customClass: {
          confirmButton: 'btn-primary'
        }
      });
      return;
    }
    if (type === "user" && !isAdmin) {
      Swal.fire({
        title: "Acesso Negado",
        text: "Você não pode adicionar produtos ao carrinho como usuário.",
        icon: "error",
        confirmButtonText: "OK",
        customClass: {
          confirmButton: 'btn-primary'
        }
      });
      return;
    }
    if (!isLoggedIn) {
      Swal.fire({
        title: "Você não está logado!",
        text: "Por favor, faça login para adicionar itens ao carrinho.",
        icon: "warning",
        confirmButtonText: "OK",
        customClass: {
          confirmButton: 'btn-primary'
        }
      }).then(() => {
        router.push("/signin");
      });
      return;
    }
    // Validação de estoque
    const existingItem = cartItems.find(cartItem => cartItem.id === item.id.toString());
    const currentQuantity = existingItem ? existingItem.quantity : 0;

    if (currentQuantity + 1 > item.stock) {
      Swal.fire({
        title: "Estoque insuficiente",
        text: `Você já tem ${currentQuantity} no carrinho e só temos ${item.stock} em estoque.`,
        icon: "error",
        confirmButtonText: "OK",
        customClass: {
          confirmButton: 'btn-primary'
        }
      });
      return;
    }
    cartService.addProducCartService(item)
    dispatch(
      addItemToCart({
        ...item,
        id: item.id.toString(),
        quantity: 1,

      })
    );
  };


  const handleItemToWishList = () => {
    dispatch(
      addItemToWishlist({
        ...item,
        status: "available",
        quantity: 1,
        imgs: {
          thumbnails: item.imgs ? item.imgs.map(img => img.url) : [],
          previews: item.imgs ? item.imgs.map(img => img.url) : [],
        },
      })
    );
  };
  const handleProductDetails = (item: Product) => {
    dispatch(
      updateproductDetails({
        ...item,
        id: item.id.toString(),
        quantity: 1,
      })
    );
  };

  return (
    <div className="group">
      <div className="relative overflow-hidden flex items-center justify-center rounded-lg bg-white shadow-1 h-[270px] mb-4">
        {<Image src={item?.imgs[0]?.url} alt="" width={250} height={250} />
        }

                {/* botões de ação - só aparece se logado */}
        {isLoggedIn && (
          <div className="absolute left-0 bottom-0 translate-y-full w-full flex items-center justify-center gap-2.5 pb-5 ease-linear duration-200 group-hover:translate-y-0">
            {/* Quick view */}
            <button
              onClick={() => {
                openModal();
                handleQuickViewUpdate();
              }}
              aria-label="visualização rápida"
              className="flex items-center justify-center w-9 h-9 rounded-[5px] shadow-1 text-dark bg-white hover:text-blue"
            >
              👁
            </button>

            {/* Comprar */}
            <button
              onClick={() => handleAddToCart()}
              className="inline-flex font-medium text-custom-sm py-[7px] px-5 rounded-[5px] bg-blue text-white hover:bg-blue-dark"
            >
              Comprar
            </button>

            {/* Favorito */}
            <button
              onClick={() => handleItemToWishList()}
              aria-label="favoritar"
              className="flex items-center justify-center w-9 h-9 rounded-[5px] shadow-1 text-dark bg-white hover:text-blue"
            >
              ❤️
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5 mb-2">
        <div className="flex items-center gap-1">
          <Image
            src="/images/icons/icon-star.svg"
            alt="star icon"
            width={15}
            height={15}
          />
          <Image
            src="/images/icons/icon-star.svg"
            alt="star icon"
            width={15}
            height={15}
          />
          <Image
            src="/images/icons/icon-star.svg"
            alt="star icon"
            width={15}
            height={15}
          />
          <Image
            src="/images/icons/icon-star.svg"
            alt="star icon"
            width={15}
            height={15}
          />
          <Image
            src="/images/icons/icon-star.svg"
            alt="star icon"
            width={15}
            height={15}
          />
        </div>

        <p className="text-custom-sm">({item.reviews})</p>
      </div>

      <h3 onClick={() => handleProductDetails(item)} className="font-medium text-dark ease-out duration-200 hover:text-blue mb-1.5">
       <Link href={`/product-details/${item.slug}`}>
                {item.title}
              </Link>
      </h3>

    {isLoggedIn ? (
        <span className="flex items-center gap-2 font-medium text-lg">
          <span className="text-dark">R${formatarValor(item.price)}</span>
          <span className="text-dark-4 line-through">
            R${formatarValor(item.discountedPrice)}
          </span>
        </span>
      ) : (
        <Link href={`/product-details/${item.slug}`}>
      <button
        className="
          flex items-center gap-2
          bg-gradient-to-r from-[#213D8A] to-[#F4A300]
          text-white font-semibold 
          px-5 py-3 rounded-2xl shadow-lg
          hover:scale-105 hover:shadow-xl hover:opacity-90
          transition-all duration-300 ease-in-out
        "
      >
        <BsCart3 size={20} />
        Ver Produto
      </button>
    </Link>
      )}
    </div>
  );
};

export default SingleGridItem;
