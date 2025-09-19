import { createSlice } from "@reduxjs/toolkit";
import { Product } from "@/types/product";

type InitialState = {
  value: Product;
};

const initialState: InitialState = {
  value: {
    title: "",
    slug: "",
    urlCanonical: "",
    reviews: 0,
    price: 0,
    discountedPrice: 0,
    id: 0,
    stock: 0,
    rating: 0,
    category: "",
    description: "",
    produto_destaque: false,
    imgs: [], // Agora é um array de objetos
    videos: [], // Agora é um array de objetos
  },
};

export const productDetails = createSlice({
  name: "productDetails",
  initialState,
  reducers: {
    updateproductDetails: (_, action) => {
      return {
        value: {
          ...action.payload,
        },
      };
    },
  },
});

export const { updateproductDetails } = productDetails.actions;
export default productDetails.reducer;
