import Signin from "@/components/Auth/Signin";
import React from "react";
import { Metadata, Viewport } from "next";
import ForgotPassword from "@/components/Auth/ForgotPassword";

export const metadata: Metadata = {
  title: "Entrar | Croi Distribuidora de Tecnologia",
  description: "Faça login na Croi Distribuidora e tenha acesso exclusivo a produtos, pedidos e muito mais.",
  openGraph: {
    title: "Entrar | Croi Distribuidora",
    description: "Acesse sua conta Croi e aproveite todos os benefícios exclusivos para clientes e revendedores.",
    url: "https://croidistribuidora.com.br/signin",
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
    title: "Entrar | Croi Distribuidora",
    description: "Entre na sua conta e acompanhe pedidos, dados cadastrais, endereços e mais.",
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
    "login croi",
    "entrar croi",
    "painel do cliente",
    "acesso croi",
    "distribuidora de tecnologia",
    "revenda tecnologia",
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
    canonical: "https://croidistribuidora.com.br/signin",
    languages: {
      "pt-BR": "https://croidistribuidora.com.br/signin",
      "en-US": "https://croidistribuidora.com.br/en/signin",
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

// 👇 Isso aqui evita os warnings de build:
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#ffffff",
};

const ForgotPasswordPage = () => {
  return (
    <main>
      <ForgotPassword />
    </main>
  );
};

export default ForgotPasswordPage;
