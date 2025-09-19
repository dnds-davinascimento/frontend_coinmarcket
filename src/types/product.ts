export type ProductImage = {
  url: string;
  key: string;
  _id: string;
};
export type ProductVideo = {
  url: string;
  key: string;
  _id: string;
};

export type Product = {
  title: string;
  slug: string;
  urlCanonical: string;
  reviews: number;
  price: number;
  discountedPrice: number;
  id: number;
  stock: number;
  rating: number;
  category: string;
  description: string;
  seotitle?: string;
  seodescription?: string;
  produto_destaque: boolean;
  imgs?: ProductImage[];
  videos?: ProductVideo[];
};
