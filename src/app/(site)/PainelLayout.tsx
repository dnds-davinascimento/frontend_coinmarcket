"use client";

import { ReactNode, useState, useEffect } from "react";
import Link from "next/link";
import useAuth from "@/app/hooks/useAuth";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { FiMenu, FiX, FiHome, FiShoppingCart, FiBox, FiList, FiUsers, FiLogOut } from "react-icons/fi";
import { LiaRouteSolid } from "react-icons/lia";
import { TbTruckDelivery } from "react-icons/tb";
import { FaRoute } from "react-icons/fa";
import { BsFillPersonVcardFill } from "react-icons/bs";
import { RxDashboard } from "react-icons/rx";
import { VscGistSecret } from "react-icons/vsc";
import { RootState, store, persistor } from "@/redux/store";
import { useSelector, Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import ModalEditProfile from "../../components/Modals/ModalEditProfile";
import { CgProfile } from "react-icons/cg";
import { rolePermissions } from "./permissions";
interface LayoutProps {
  children: ReactNode;
}

function PainelLayoutContent({ children }: LayoutProps) {
  useAuth();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [pageTitle, setPageTitle] = useState<string>("Dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const pathname = usePathname();

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  useEffect(() => {
    const title = pathname.split("/")[1] || "Dashboard";
    setPageTitle(title.charAt(0).toUpperCase() + title.slice(1));
  }, [pathname]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleMenuClick = () => {
    setIsMobileMenuOpen(false);
  };

  const menuItems = [
    { href: "/", icon: <FiHome size={20} />, label: "Home" },
    { href: "/painel", icon: <RxDashboard size={20} />, label: "Dashboard" },
    { href: "/vendas", icon: <FiShoppingCart size={20} />, label: "Vendas" },
    { href: "/entregas", icon: <TbTruckDelivery size={20} />, label: "Entregas" },
    { href: "/rotas", icon: <FaRoute size={20} />, label: "Rotas" },
    { href: "/gerenciadorderotas", icon: <LiaRouteSolid size={20} />, label: "Gerenciador de Rotas" },
    { href: "/clientes", icon: <BsFillPersonVcardFill size={20} />, label: "Clientes" },
    { href: "/produtos", icon: <FiBox size={20} />, label: "Produtos" },
    { href: "/categorias", icon: <FiList size={20} />, label: "Categorias" },
    { href: "/usuarios", icon: <FiUsers size={20} />, label: "Usuários" },
    { href: "/credenciais", icon: <VscGistSecret size={20} />, label: "Credenciais" },
  ];

  const user = useSelector((state: RootState) => state.userReducer);
  const { name, id, cargoUser, type } = user;
let filteredMenu = menuItems;

// Se não for admin, aplica as permissões do cargo
if (type !== "admin") {
  const allowedRoutes = rolePermissions[cargoUser] || [];
  filteredMenu = menuItems.filter((item) =>
    allowedRoutes.includes(item.href)
  );
}
  const [isModalEditOpen, setModalEditOpen] = useState(false);
  const openModaledit = (user_id: string) => {
    setModalEditOpen(true);

  };
  const closeModalEdit = () => {
    setModalEditOpen(false);
    window.location.reload();
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 ">
      {/* Botão do menu mobile */}
      <button
        onClick={toggleMobileMenu}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-white dark:bg-gray-800 shadow-md"
      >
        {isMobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      {/* Sidebar */}
      <div
        className={`fixed md:relative z-40 w-64 h-full bg-white dark:bg-gray-800 shadow-md transform transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0 border-r-2 border-double border-blue-600 dark:border-blue-300 shadow-lg "

          }`}
      /* style={{ borderRightColor: '#585858ff' }} */
      >
        <div className="p-4 flex flex-col h-full overflow-y-auto scrollbar-hide">


          <Link href="/painel" className="flex-shrink-0 p-4">
            <Image src="/images/logo/logo.png" alt="Logo" width={120} height={40} className="mx-auto" />
          </Link>

          <nav className="flex-1 mt-6">
            <ul className="space-y-2">
              {filteredMenu.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={handleMenuClick}
                    className={`flex items-center px-4 py-3 text-lg rounded-lg transition-all duration-200 shadow-md
                      ${pathname === item.href
                        ? "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 border-2 border-double border-blue-600 dark:border-blue-300 shadow-xl"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:shadow-lg hover:border hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                  >
                    <span className="mr-3">{item.icon}</span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

          </nav>

          <div className="mt-auto mb-4">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 text-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
            >
              <FiLogOut size={20} className="mr-3" />
              Sair
            </button>
          </div>
        </div>
      </div>

      {/* Conteúdo principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white dark:bg-gray-800 shadow-sm p-4 flex justify-between items-center pl-16 md:pl-4 border-b-2 border-blue-600 dark:border-blue-300 shadow-xl">
          <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white">{pageTitle}</h1>
          <div className="flex items-center space-x-4">
            <div className="text-lg font-semibold text-gray-900 dark:text-white flex gap-4 ">
              {name ? `Bem-vindo, ${name}` : "Usuário"}
              <CgProfile size={30} className="cursor-pointer" onClick={() => openModaledit(id)} />
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 bg-gray-50 dark:bg-gray-900 overflow-y-auto">
          {children}
        </main>
        <ModalEditProfile
          isOpen={isModalEditOpen}
          onClose={closeModalEdit}
          user_id={id}
        />
      </div>
    </div>
  );
}

// Aqui embrulha tudo no Redux Provider
export default function PainelLayout(props: LayoutProps) {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <PainelLayoutContent {...props} />
      </PersistGate>
    </Provider>
  );
}
