import React from "react";
import Cart from "@/components/Cart";
import { Metadata } from "next";

// Exportação do metadata sem as configurações de viewport e temas
export const metadata: Metadata = {
  title: "Carrinho | Croi Distribuidora de Tecnologia",
  description: "Confira os produtos que você adicionou ao carrinho. Finalize sua compra com segurança e tecnologia de ponta na Croi Distribuidora.",
  openGraph: {
    title: "Carrinho | Croi Distribuidora",
    description: "Revise seus produtos e finalize seu pedido com segurança na maior distribuidora de tecnologia do Brasil.",
    url: "https://croi.tech/cart",
    siteName: "Croi Distribuidora",
    images: [
      {
        url: "https://croidistribuidora.com.br/_next/image?url=%2Fimages%2Flogo%2Flogo.png&w=1200&q=75",
        width: 1200,
        height: 600,
        alt: "Logo da Croi Distribuidora",
      },
    ],
    locale: "pt-BR",  
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Carrinho | Croi Distribuidora de Tecnologia",
    description: "Confira os produtos que você adicionou ao carrinho. Finalize sua compra com segurança e tecnologia de ponta na Croi Distribuidora.",
    images: [
      {
        url: "https://croidistribuidora.com.br/_next/image?url=%2Fimages%2Flogo%2Flogo.png&w=1200&q=75",
        width: 1200,
        height: 600,
        alt: "Logo da Croi Distribuidora",
      },
    ],
  },
  keywords: [
    "carrinho de compras",
    "croi distribuidora",
    "tecnologia",
    "produtos de tecnologia",
    "finalizar compra",
    "compras online",
    "distribuidora de tecnologia",
    "croi",
    "croi tech",
    "croi distribuidora de tecnologia",
  ],
  authors: [
    {
      name: "Croi Distribuidora",
      url: "https://croi.tech",
    },
  ],
  creator: "Croi Distribuidora",
  applicationName: "Croi Distribuidora",
  formatDetection: {
    telephone: false, 
    address: false,
    email: false,
  },
  category: "Shopping",
  referrer: "origin-when-cross-origin",
  verification: {
    google: "google-site-verification=your-verification-code",
  },
  alternates: {
    canonical: "https://croi.tech/cart",
    languages: {
      "pt-BR": "https://croi.tech/cart",
      "en-US": "https://croi.tech/en/cart",
    },
  },
  icons: {
    icon: [
      {
        url: "/favicon.ico",
        type: "image/x-icon",
      },
    ],
    shortcut: [
      {
        url: "/favicon.ico",
        type: "image/x-icon",
      },
    ],
    apple: [
      {
        url: "/apple-touch-icon.png",
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
  metadataBase: new URL("https://croi.tech"),
  robots: {
    index: true,
    follow: true,
  },
};

// Exportação separada do viewport
export const viewport = {
  viewport: "width=device-width, initial-scale=1",
  colorScheme: "light",
  themeColor: "#ffffff"
};

const CartPage = () => {
  return (
    <>
      <Cart />
    </>
  );
};

export default CartPage;
