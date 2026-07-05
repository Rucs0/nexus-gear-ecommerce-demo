export type ProductCategory = "keyboards" | "cases" | "cables" | "audio";

// Drives the small merchandising badge on ProductCard — optional because
// most products carry neither label.
export type ProductBadge = "bestseller" | "new";

export interface ProductVariant {
  color: string;
  inStock: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  images: string[];
  variants: ProductVariant[];
  rating: number;
  description: string;
  badge?: ProductBadge;
}

export interface CartItem {
  product: Product;
  selectedVariant: ProductVariant;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

export type CartAction =
  | {
      type: "ADD_ITEM";
      payload: { product: Product; selectedVariant: ProductVariant; quantity: number };
    }
  | {
      type: "REMOVE_ITEM";
      payload: { productId: string; variantColor: string };
    }
  | {
      type: "UPDATE_QUANTITY";
      payload: { productId: string; variantColor: string; quantity: number };
    }
  | { type: "CLEAR_CART" };
