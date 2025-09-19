import Signup from "@/components/Auth/Signup";
import React from "react";
import { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Criar Conta | Croi Distribuidora de Tecnologia",
  description: "Cadastre-se na Croi Distribuidora e aproveite ofertas exclusivas em produtos de tecnologia.",
  openGraph: {
    title: "Criar Conta | Croi Distribuidora",
    description: "Abra sua conta na Croi e tenha acesso a condições especiais para revendedores e empresas.",
    url: "https://croidistribuidora.com.br/signup",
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
    title: "Criar Conta | Croi Distribuidora",
    description: "Cadastre-se gratuitamente e tenha acesso completo aos produtos da Croi Distribuidora.",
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
    "cadastro croi",
    "criar conta croi",
    "nova conta croi",
    "revendedor croi",
    "distribuidora de tecnologia",
    "croi tecnologia",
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
    canonical: "https://croidistribuidora.com.br/signup",
    languages: {
      "pt-BR": "https://croidistribuidora.com.br/signup",
      "en-US": "https://croidistribuidora.com.br/en/signup",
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

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#ffffff",
};

const SignupPage = () => {
  return (
    <main>
      <Signup />
    </main>
  );
};

export default SignupPage;
