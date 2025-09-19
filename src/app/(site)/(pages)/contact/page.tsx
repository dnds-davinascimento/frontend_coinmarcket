import Contact from "@/components/Contact";
import { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Fale Conosco | Croi Distribuidora de Tecnologia",
  description: "Entre em contato com a Croi Distribuidora. Tire dúvidas, solicite suporte ou fale com nosso time comercial.",
  openGraph: {
    title: "Fale Conosco | Croi Distribuidora",
    description: "Precisa de ajuda? Fale com a Croi Distribuidora pelo formulário, WhatsApp ou telefone. Atendimento rápido e profissional.",
    url: "https://croidistribuidora.com.br/contato",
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
    title: "Fale Conosco | Croi Distribuidora de Tecnologia",
    description: "Fale com a Croi Distribuidora de forma simples e rápida. Nosso time está pronto para atender você.",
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
    "contato croi",
    "fale conosco croi",
    "suporte croi distribuidora",
    "atendimento croi",
    "telefone croi",
    "croi distribuidora de tecnologia",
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
    telephone: true,
    address: false,
    email: true,
  },
  category: "Technology",
  referrer: "origin-when-cross-origin",
  alternates: {
    canonical: "https://croidistribuidora.com.br/contato",
    languages: {
      "pt-BR": "https://croidistribuidora.com.br/contato",
      "en-US": "https://croidistribuidora.com.br/en/contact",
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

// ✅ Correção dos warnings aqui:
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: "#ffffff",
};

const ContactPage = () => {
  return (
    <main>
      <Contact />
    </main>
  );
};

export default ContactPage;
