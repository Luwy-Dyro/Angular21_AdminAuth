export type Product = {
  id: number;
  title: string;
  brand?: string;
  category: string;
  price: number;
  rating?: number;
  thumbnail?: string;
  stock?: number;
};

export type ProductsResponse = {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
};
