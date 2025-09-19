// src/services/apiCart.ts
import axios from 'axios';
import { Product } from "@/types/product";

interface ProductOrder {
  _id: string;
  nome: string;
  quantidade: number;
  un: string;
  preco_de_venda: number;
  desconto: number;
  precoTotal: number;
  estoque: number;
  produto_servico: boolean;
}

interface CreateOrderPayload {

  produtos: ProductOrder[];
  valorTotal: number;
  valor_de_Desconto: number;
  ItensTotal: number;

  // Outros campos opcionais podem ser adicionados aqui
}

const API_URL = `${process.env.NEXT_PUBLIC_API_BACKEND_URL}`; // Substitua pela URL do seu backend

const getAuthHeaders = () => {
 
  const id = typeof localStorage !== 'undefined' ? localStorage.getItem('id') : null;

  return {
    'Content-Type': 'application/json',
   
    id: id || '',
    
  };
};
const headers = getAuthHeaders();
export const cartService = {
 
async getByCartConsumidor(): Promise<any> {
 
  

  // Verifica se o headers está disponível
  if (!headers || !headers.id) {
  
    throw new Error("Headers or ID is not available");
  }


  try {
    const response = await axios.get(`${API_URL}/getByConsumidor`, {
      withCredentials: true, // necessário pra enviar os cookies automaticamente
      headers, // se tiver outros headers, como content-type
    });
   
    // Verifica se a resposta contém dados  

    return response.data;
  } catch (error) {

    throw error;
  }
}
,
  async getByOrderConsumidor(): Promise<any> {

    try {
      
      const response = await axios.get(`${API_URL}/getByOrderConsumidor`, {headers, withCredentials: true});
      
      return response.data;
    } catch (error) {
    
      throw error;
    }
  },
  async getOrderDetails(orderId: string): Promise<any> {

    try {
      
      const response = await axios.get(`${API_URL}/getOrderDetails/${orderId}`, {headers, withCredentials: true});
      
      return response.data;
    } catch (error) {
     
      throw error;
    }
  },
  
  async addProducCartService(item:Product): Promise<any> {

    try {
      
      const response = await axios.post(`${API_URL}/addProduto`, item,{headers, withCredentials: true});
      return response.data;
    } catch (error) {

      throw error;
    }
  },
  async RemoveProductFromCart(item:Product): Promise<any> {

    try {
      
      const response = await axios.put(`${API_URL}/RemoveProductFromCart`, item,{headers, withCredentials: true});
      return response.data;
    } catch (error) {
     
      throw error;
    }
  },
  async increaseProductQuantity(item:Product): Promise<any> {

    try {
      
      const response = await axios.put(`${API_URL}/increaseProductQuantity`, item,{headers, withCredentials: true});
      return response.data;
    } catch (error) {
      
      throw error;
    }
  },
  async decreaseProductQuantity(item:Product): Promise<any> {

    try {
      
      const response = await axios.put(`${API_URL}/decreaseProductQuantity`, item,{headers, withCredentials: true});
      return response.data;
    } catch (error) {
      throw error;
    }
  },
  async createOrder(orderData: CreateOrderPayload): Promise<any> {

    try {
      
      const response = await axios.post(`${API_URL}/createOrder`, orderData,{headers, withCredentials: true});
      return response.data;
    } catch (error) {
     
      throw error;
    }
  },


};