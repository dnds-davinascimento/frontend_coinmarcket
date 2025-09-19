import { createSelector, createSlice, PayloadAction, createAsyncThunk} from "@reduxjs/toolkit";
import { RootState } from "../store";
import { cartService } from "@/services/cartService"; // Seu serviço de API
type InitialState = {
  items: CartItem[];
  loading: boolean;
  error: string | null;
};
export type ProductImage = {
  url: string;
  key: string;
  _id: string;
};
type CartItem = {
  id: string; // Alterado de number para string
  title: string;
  price: number;
  discountedPrice: number;
  totalPrice?: number;
  quantity: number;
  imgs?: ProductImage[];
};

const initialState: InitialState = {
  items: [],
  loading: false,
  error: null,
};

// Thunk para carregar o carrinho do backend
export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async () => {
    try {
      const response = await cartService.getByCartConsumidor();
   
     
     
      
      // Verifica se existe pelo menos um carrinho
      if (!response || response.length === 0) {
       
        return [];
      }
      // Acessa o primeiro carrinho (assumindo que é o carrinho ativo)
      const carrinhoAtivo = response;
      
      // Mapeia os produtos para o formato esperado pelo frontend
      return carrinhoAtivo.produtos?.map((produto: any) => ({
        id: produto._id,
        title: produto.nome,
        price: produto.preco_de_Venda,
        discountedPrice: produto.preco_de_Venda - (produto.desconto || 0),
        quantity: produto.quantidade,
        totalPrice: produto.precoTotal,
        imgs: produto.imgs
      }));
    } catch (error) {
     
      throw error;
    }
  }
);
export const cart = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItemToCart: (state, action: PayloadAction<CartItem>) => {
      const { id, title, price, quantity, discountedPrice, imgs } =
        action.payload;
      const existingItem = state.items.find((item) => item.id === id);
      

      if (existingItem) {
        existingItem.quantity += quantity;
        existingItem.totalPrice = parseFloat((existingItem.price * existingItem.quantity).toFixed(2));
      } else {
        state.items.push({
          id,
          title,
          price,
          totalPrice: price * quantity,
          quantity,
          discountedPrice,
          imgs, // Adiciona as imagens ao item do carrinho
        });
      }
    },
    removeItemFromCart: (state, action: PayloadAction<string>) => {
      const itemId = action.payload;
      state.items = state.items.filter((item) => item.id !== itemId);
    },
    updateCartItemQuantity: (
      state,
      action: PayloadAction<{ id: string; quantity: number }>
    ) => {
      const { id, quantity } = action.payload;
      const existingItem = state.items.find((item) => item.id === id);

      if (existingItem) {
        existingItem.quantity = quantity;
        existingItem.totalPrice = parseFloat((existingItem.price * quantity).toFixed(2));
      }
    },

    removeAllItemsFromCart: (state) => {
      state.items = [];
    },
    clearCart: (state) => {
      state.items = [];
      state.loading = false;
      state.error = null;
    }
  },
  
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch cart';
      });
  },
});

export const selectCartItems = (state: RootState) => state.cartReducer.items;

export const selectTotalPrice = createSelector([selectCartItems], (items) => {
  
  if (!items || items.length === 0) return 0;

  // Soma os totais com precisão de 2 casas decimais
  const total = items.reduce((sum, item) => {
    const itemTotal = item.totalPrice || 0;
    return sum + parseFloat(itemTotal.toFixed(2)); // Garante 2 casas decimais
  }, 0);

  return total;
});

export const {
  addItemToCart,
  removeItemFromCart,
  updateCartItemQuantity,
  removeAllItemsFromCart,
  clearCart
} = cart.actions;
export default cart.reducer;
