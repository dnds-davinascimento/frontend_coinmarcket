import MyAccount from "@/components/MyAccount";
import React from "react";
import { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Minha Conta | Croi Distribuidora de Tecnologia",
  description: "Acesse sua conta na Croi Distribuidora. Visualize seus pedidos, dados cadastrais, endereços e muito mais com segurança.",
  openGraph: {
    title: "Minha Conta | Croi Distribuidora",
    description: "Gerencie seus pedidos, dados pessoais e informações de pagamento com total segurança na sua conta Croi.",
    url: "https://croidistribuidora.com.br/minha-conta",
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
    title: "Minha Conta | Croi Distribuidora de Tecnologia",
    description: "Gerencie seus dados e pedidos com segurança em sua conta da Croi Distribuidora.",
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
    "minha conta",
    "meus pedidos",
    "dados cadastrais",
    "área do cliente",
    "croi distribuidora",
    "login croi",
    "painel do cliente",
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
  category: "Technology",
  referrer: "origin-when-cross-origin",
  alternates: {
    canonical: "https://croidistribuidora.com.br/minha-conta",
    languages: {
      "pt-BR": "https://croidistribuidora.com.br/minha-conta",
      "en-US": "https://croidistribuidora.com.br/en/account",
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

// ✅ Corrige os warnings do build:
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#ffffff",
};

const MyAccountPage = () => {
  return (
    <main>
      <MyAccount />
    </main>
  );
};

export default MyAccountPage;
