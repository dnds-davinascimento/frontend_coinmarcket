"use client";
import React from "react";
import Image from "next/image";
import { Product } from "@/types/product";
import { useModalContext } from "@/app/context/QuickViewModalContext";
import { updateQuickView } from "@/redux/features/quickView-slice";
import { addItemToCart } from "@/redux/features/cart-slice";
import { addItemToWishlist } from "@/redux/features/wishlist-slice";
import { updateproductDetails } from "@/redux/features/product-details";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import Link from "next/link";
import { formatarValor } from "@/utils/formatarValor";
import Swal from 'sweetalert2';
import { useRouter } from 'next/navigation';
import { cartService } from "@/services/cartService";
import { BsCart3 } from "react-icons/bs";

const ProductItem = ({ item }: { item: Product }) => {
  const router = useRouter();
  const { openModal } = useModalContext();
  const user = useSelector((state: RootState) => state.userReducer);
  const dispatch = useDispatch<AppDispatch>();
  const cartItems = useSelector((state: RootState) => state.cartReducer.items);
  const { isLoggedIn } = user;
  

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
      });
      return;
    }
    if (type === "user" && !isAdmin) {
      Swal.fire({
        title: "Acesso Negado",
        text: "Você não pode adicionar produtos ao carrinho como usuário.",
        icon: "error",
        confirmButtonText: "OK",
      });
      return;
    }
    if (!isLoggedIn) {
      Swal.fire({
        title: "Você não está logado!",
        text: "Por favor, faça login para adicionar itens ao carrinho.",
        icon: "warning",
        confirmButtonText: "OK",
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
      });
      return;
    }

    cartService.addProducCartService(item);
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
      {/* imagem */}
      <div className="relative overflow-hidden flex items-center justify-center rounded-lg bg-[#fff] h-[270px] mb-4">
        {item.imgs?.[0]?.url && (
          <Image
            src={item.imgs[0].url}
            alt="imagem do produto"
            width={250}
            height={250}
            priority
          />
        )}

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

      {/* avaliações */}
      <div className="flex items-center gap-2.5 mb-2">
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <Image
              key={i}
              src="/images/icons/icon-star.svg"
              alt="star icon"
              width={14}
              height={14}
            />
          ))}
        </div>
        <p className="text-custom-sm">({item.reviews})</p>
      </div>

      {/* título */}
      <h3
        className="font-medium text-dark ease-out duration-200 hover:text-blue mb-1.5"
        onClick={() => handleProductDetails(item)}
      >
        <Link href={`/product-details/${item.slug}`}>
          {item.title}
        </Link>
      </h3>

      {/* preços - só aparece se logado */}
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

export default ProductItem;
