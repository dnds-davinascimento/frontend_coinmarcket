"use client";
import { Product } from "@/types/product";
import { useEffect, useState } from "react";
import { useLoading } from "../../app/context/LoaderContext";
import axios from "axios";
import Swal from "sweetalert2";
import { useAuthHeaders } from "../../app/hooks/useAuthHeaders";
import { useDebounce } from "use-debounce";
interface tabelas_precos {
  nome: string;
  valor: string;
  mostrar: boolean;
  precopj: boolean;
  precopf: boolean;
  promocional: boolean;
}

const fetchProducts = async (
  headers: any,
  searchTerm?: string,
  categoria?: string,
  codigoInterno?: string,

): Promise<Product[]> => {
  const url = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}/products`;

  
  const params: any = {
    
  };

  // Lógica inteligente de priorização de filtros
  if (searchTerm) {
    params.nome = searchTerm;
  }
  
  if (codigoInterno) {
    params.codigo_interno = codigoInterno;
  }

  if (categoria) {
    params.categoria = categoria;
  }



  try {
    const response = await axios.get(url, { 
        headers: {
      "Content-Type": "application/json",
    },
    withCredentials: true, // ESSENCIAL pra enviar o cookie
      params
    });
    console.log("Fetched products:", response.data);  
  

 
// Verifica o tipo de usuário para definir o preço
const userType = localStorage.getItem("typeCustomer");
/* produto com estoque igual a zero não será exibido   */

return response.data
.filter((item: any) => item.estoque > 0)
.map((item: any) => {
  const tabelas = item.tabelas_precos || [];
  let price = 0;
  // 2. Se ainda não achou preço, tenta usar qualquer tabela com mostrar = true
  if (price === 0) {
    const tabelaMostrada = tabelas.find((t: any) => t.mostrar === true);
    if (tabelaMostrada) {
      price = parseFloat(tabelaMostrada.valor);
    }
  }
  // 1. Verifica se é PJ ou PF e busca o primeiro valor com mostrar = true
  if (userType === "company" && price === 0) {
    const tabelaPJ = tabelas.find((t: any) => t.precopj === true);
    if (tabelaPJ) {
      price = parseFloat(tabelaPJ.valor);
    }
  } else if (userType === "individual"  && price === 0) {
    const tabelaPF = tabelas.find((t: any) => t.precopf === true);
    if (tabelaPF) {
      price = parseFloat(tabelaPF.valor);
    }
  }



  // 3. Se ainda assim não tiver preço, tenta pegar o da tabela DISTRIB
  if (price === 0) {
    const tabelaDist = tabelas.find((t: any) => t.nome === "DISTRIB");
    if (tabelaDist) {
      price = parseFloat(tabelaDist.valor);
    }
  }


  const precoComAcrescimo = price + (price * 0.1); // 10% de acréscimo

  return {
    id: item._id,
    title: item.nome,
    slug: item.slug || "",
    urlCanonical: item.urlCanonical || "",
    price: price,
    discountedPrice: precoComAcrescimo,
    category: item.categoria?.nome || '',
    description: item.description || '',
    seotitle: item.seotitle || '',
    seodescription: item.seodescription || '',
    imgs: item.imgs || [],
    reviews: item.avaliacoes?.length || 0,
    stock: item.estoque || 0,
    rating: item.avaliacao || 0,
    produto_destaque: item.produto_marcket || false,
    verificados: item.verificados || false,
  };
});


  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
};

const useShopData = (
  
  searchTerm?: string,
  categoriaId?: string,
  codigoInterno?: string,

) => {
  
  const { setLoading } = useLoading();
  const [products, setProducts] = useState<Product[]>([]);

  
  const { headers } = useAuthHeaders();
  
  // Aplicar debounce apenas no searchTerm para melhor experiência
  const [debouncedSearchTerm] = useDebounce(searchTerm, 500);

useEffect(() => {
  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await fetchProducts(
        headers,
        debouncedSearchTerm,
        categoriaId,
        codigoInterno,
      );

      setProducts(data);
    } catch (error) {
      
      Swal.fire({
        icon: "error",
        title: "Erro",
        text: "Não foi possível carregar os produtos",
      });
    } finally {
      setLoading(false);
    }
  };

  loadProducts();
}, [
  setLoading,
  debouncedSearchTerm,
  categoriaId,
  codigoInterno,
  headers,  // add aqui pra resolver o warning
]);


  return products;
};

export default useShopData;