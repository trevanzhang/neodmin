export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Furniture',
  'Clothing',
  'Toys',
  'Groceries',
  'Books',
  'Jewelry',
  'Beauty Products'
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const PRODUCT_SORT_FIELDS = [
  'name',
  'category',
  'price',
  'created_at',
  'updated_at'
] as const;

export interface Product {
  photo_url: string;
  name: string;
  description: string;
  created_at: string;
  price: number;
  id: number;
  category: ProductCategory;
  updated_at: string;
}

export type ProductFilters = {
  page?: number;
  limit?: number;
  categories?: string;
  search?: string;
  sort?: string;
};

export type ProductsResponse = {
  success: boolean;
  time: string;
  message: string;
  total_products: number;
  offset: number;
  limit: number;
  products: Product[];
};

export type ProductByIdResponse =
  | {
      success: true;
      time: string;
      message: string;
      product: Product;
    }
  | {
      success: false;
      message: string;
    };

export type ProductMutationPayload = {
  name: string;
  category: ProductCategory;
  price: number;
  description: string;
};

export type ProductMutationResponse =
  | {
      success: true;
      message: string;
      product: Product;
    }
  | {
      success: false;
      message: string;
    };

export type ProductDeleteResponse = {
  success: boolean;
  message: string;
};
