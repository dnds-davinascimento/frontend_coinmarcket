import Home from "@/components/Home";
import { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Croi Distribuidora de Tecnologia | Produtos e Soluções em TI",
  description: "Conheça a Croi Distribuidora, sua parceira em tecnologia. Produtos de informática, segurança, energia e muito mais com atendimento especializado.",
  openGraph: {
    title: "Croi Distribuidora de Tecnologia",
    description: "Encontre produtos tecnológicos de ponta para sua empresa e revenda com a Croi Distribuidora.",
    url: "https://croidistribuidora.com.br",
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
    title: "Croi Distribuidora de Tecnologia",
    description: "Produtos e soluções em tecnologia para empresas e revendas. Faça parte da Croi Distribuidora!",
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
    "croi distribuidora",
    "tecnologia",
    "produtos de informática",
    "distribuidora de tecnologia",
    "revenda de tecnologia",
    "segurança eletrônica",
    "energia solar",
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
    canonical: "https://croidistribuidora.com.br",
    languages: {
      "pt-BR": "https://croidistribuidora.com.br",
      "en-US": "https://croidistribuidora.com.br/en",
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

export default function HomePage() {
  return (
    <>
      <Home />
    </>
  );
}
