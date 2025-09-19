"use client";
import { useEffect } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { fetchCart } from "@/redux/features/cart-slice";

export default function LoadCart() {
  const dispatch = useAppDispatch();

  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  useEffect(() => {
    if (isLoggedIn) {
      dispatch(fetchCart());
    }
  }, [dispatch,isLoggedIn]);

  return null; // Este componente não renderiza nada
}