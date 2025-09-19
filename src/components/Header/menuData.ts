import { Menu } from "@/types/Menu";

export const menuData: Menu[] = [
  {
    id: 1,
    title: "Home",
    newTab: false,
    path: "/",
  },
/*   {
    id: 2,
    title: "Loja",
    newTab: false,
    path: "/explore-all-products",
  }, */
  {
    id: 3,
    title: "Contato",
    newTab: false,
    path: "/contact",
  },
  {
    id: 6,
    title: "Páginas",
    newTab: false,
    path: "/",
    submenu: [
      {
        id: 61,
        title: "Produtos",
        newTab: false,
        path: "/explore-all-products",
      },
      /* {
        id: 62,
        title: "Loja sem Barra Lateral",
        newTab: false,
        path: "/shop-without-sidebar",
      }, */
 /*      {
        id: 64,
        title: "Finalizar Compra",
        newTab: false,
        path: "/checkout",
      }, */
      {
        id: 65,
        title: "Carrinho",
        newTab: false,
        path: "/cart",
      },
/*       {
        id: 66,
        title: "Lista de Desejos",
        newTab: false,
        path: "/wishlist",
      }, */
      {
        id: 67,
        title: "Entrar",
        newTab: false,
        path: "/signin",
      },
      {
        id: 68,
        title: "Cadastrar",
        newTab: false,
        path: "/signup",
      },
      {
        id: 69,
        title: "Minha Conta",
        newTab: false,
        path: "/my-account",
      },
      {
        id: 70,
        title: "Contato",
        newTab: false,
        path: "/contact",
      },
      {
        id: 71,
        title: "Painel",
        newTab: false,
        path: "/painel",
      },
/*       {
        id: 62,
        title: "Erro",
        newTab: false,
        path: "/error",
      }, */
/*       {
        id: 63,
        title: "E-mail Enviado",
        newTab: false,
        path: "/mail-success",
      }, */
    ],
  },
  /* {
    id: 7,
    title: "Blogs",
    newTab: false,
    path: "/",
    submenu: [
      {
        id: 71,
        title: "Blog Grid com Barra Lateral",
        newTab: false,
        path: "/blogs/blog-grid-with-sidebar",
      },
      {
        id: 72,
        title: "Blog Grid",
        newTab: false,
        path: "/blogs/blog-grid",
      },
      {
        id: 73,
        title: "Detalhes do Blog com Barra Lateral",
        newTab: false,
        path: "/blogs/blog-details-with-sidebar",
      },
      {
        id: 74,
        title: "Detalhes do Blog",
        newTab: false,
        path: "/blogs/blog-details",
      },
    ],
  }, */
];