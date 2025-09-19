"use client";
import { useState, useEffect } from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { GoogleAnalytics } from '@next/third-parties/google';
import { store, persistor } from "@/redux/store";
import Head from "next/head";
import "../css/euclid-circular-a-font.css";
import "../css/style.css";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { usePathname } from "next/navigation";
import { ModalProvider } from "../context/QuickViewModalContext";
import { CartModalProvider } from "../context/CartSidebarModalContext";
import QuickViewModal from "@/components/Common/QuickViewModal";
import CartSidebarModal from "@/components/Common/CartSidebarModal";
import { PreviewSliderProvider } from "../context/PreviewSliderContext";
import PreviewSliderModal from "@/components/Common/PreviewSlider";
import PainelLayout from "./PainelLayout";
import ScrollToTop from "@/components/Common/ScrollToTop";
import PreLoader from "@/components/Common/PreLoader";
import { LoadingProvider } from "@/app/context/LoaderContext";
import LoadCart from "../hooks/LoadCart";
import RegisterSW from "@/components/RegisterSW/index.";
import LoaderOverlay from "@/components/Common/LoaderOverlay";


function ReduxWrapper({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <LoadCart />
        <ModalProvider>
          <CartModalProvider>
            <PreviewSliderProvider>
              <Header />
              {children}
              <Footer />
              <QuickViewModal />
              <CartSidebarModal />
              <PreviewSliderModal />
            </PreviewSliderProvider>
          </CartModalProvider>
        </ModalProvider>
      </PersistGate>
    </Provider>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  const isPainelRoute = [
    "/painel",
    "/usuarios",
    "/produtos",
    "/categorias",
    "/vendas",
    "/vendaId",
    "/credenciais",
    "/clientes",
    "/entregas",
    "/entregaId",
    "/rotas",
    "/gerenciadorderotas",
    "/rotaId",
  ].some((path) => pathname?.startsWith(path));

  return (
    <html lang="pt-BR" suppressHydrationWarning={true}>
      <Head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Croi" />
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <meta name="theme-color" content="#000000" />
      </Head>

      <body>
        {loading ? (
          <PreLoader />
        ) : (
    <LoadingProvider>
  <LoaderOverlay /> {/* <- esse carinha aqui mostra o loading */}
  {isPainelRoute ? (
    <PainelLayout>{children}</PainelLayout>
  ) : (
    <>
      {process.env.NODE_ENV === "production" && (
        <GoogleAnalytics gaId="G-L3S0Q606TS" />
      )}
      <ReduxWrapper>{children}</ReduxWrapper>
    </>
  )}
  <ScrollToTop />
</LoadingProvider>
        )}
        <RegisterSW />
      </body>
    </html>
  );
}