import React from "react";
import ShopWithSidebar from "@/components/ShopWithSidebar";
import { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Produtos de Tecnologia | Croi Distribuidora",
  description: "Confira os produtos disponíveis na Croi Distribuidora. Tudo que você precisa em tecnologia para empresas, revendas e integradores, com os melhores preços.",
  openGraph: {
    title: "Produtos de Tecnologia | Croi Distribuidora",
    description: "Encontre os melhores produtos de informática, segurança, redes, energia e mais. Entregamos para todo o Brasil com agilidade.",
    url: "https://croidistribuidora.com.br/produtos",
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
    title: "Produtos de Tecnologia | Croi Distribuidora",
    description: "Produtos tecnológicos de alta qualidade para empresas e revendas. Veja nossa vitrine completa com filtros por categoria, marca e mais.",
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
    "produtos de tecnologia",
    "croi distribuidora",
    "distribuidora tech",
    "revenda de informática",
    "produtos eletrônicos",
    "energia solar",
    "segurança",
    "hardware",
    "informática",
  ],
  authors: [
    {
      name: "Croi Distribuidora",
      url: "https://croidistribuidora.com.br",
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
  alternates: {
    canonical: "https://croidistribuidora.com.br/produtos",
    languages: {
      "pt-BR": "https://croidistribuidora.com.br/produtos",
      "en-US": "https://croidistribuidora.com.br/en/products",
    },
  },
  icons: {
    icon: [{ url: "/favicon.ico", type: "image/x-icon" }],
    shortcut: [{ url: "/favicon.ico", type: "image/x-icon" }],
    apple: [
      {
        url: "/apple-touch-icon.png",
        type: "image/png",
        sizes: "180x180",
      },
    ],
  },
  metadataBase: new URL("https://croidistribuidora.com.br"),
  robots: {
    index: true,
    follow: true,
  },
};

// ✅ Correção da viewport e esquema de cor aqui:
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#ffffff",
};

const ShopWithSidebarPage = () => {
  return (
    <main>
      <ShopWithSidebar />
    </main>
  );
};

export default ShopWithSidebarPage;
