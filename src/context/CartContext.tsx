import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from "react";
import type { CartAction, CartItem, CartState } from "../types";

const initialState: CartState = { items: [], totalItems: 0, totalPrice: 0 };

// A line item is identified by product + chosen variant, not just product —
// two colors of the same keyboard are separate rows in the cart.
function isSameLine(item: CartItem, productId: string, variantColor: string): boolean {
  return item.product.id === productId && item.selectedVariant.color === variantColor;
}

function computeTotals(items: CartItem[]): Pick<CartState, "totalItems" | "totalPrice"> {
  return items.reduce(
    (totals, item) => ({
      totalItems: totals.totalItems + item.quantity,
      totalPrice: totals.totalPrice + item.product.price * item.quantity,
    }),
    { totalItems: 0, totalPrice: 0 },
  );
}

// The discriminated union on CartAction is what makes this switch safe:
// inside each case, TypeScript narrows `action` to that one variant, so
// `action.payload` is typed exactly for ADD_ITEM/REMOVE_ITEM/etc. with no
// casting. The `default` branch below only compiles because every member
// of the union is handled above — add a 5th action type without a case for
// it, and `action` in `default` stops being assignable to `never`.
function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const { product, selectedVariant, quantity } = action.payload;
      const alreadyInCart = state.items.some((item) =>
        isSameLine(item, product.id, selectedVariant.color),
      );

      const items = alreadyInCart
        ? state.items.map((item) =>
            isSameLine(item, product.id, selectedVariant.color)
              ? { ...item, quantity: item.quantity + quantity }
              : item,
          )
        : [...state.items, { product, selectedVariant, quantity }];

      return { items, ...computeTotals(items) };
    }

    case "REMOVE_ITEM": {
      const items = state.items.filter(
        (item) => !isSameLine(item, action.payload.productId, action.payload.variantColor),
      );
      return { items, ...computeTotals(items) };
    }

    case "UPDATE_QUANTITY": {
      const { productId, variantColor, quantity } = action.payload;
      // Dropping to 0 (or below) removes the line rather than leaving a
      // zero-quantity row for the Cart page to special-case.
      const items =
        quantity <= 0
          ? state.items.filter((item) => !isSameLine(item, productId, variantColor))
          : state.items.map((item) =>
              isSameLine(item, productId, variantColor) ? { ...item, quantity } : item,
            );
      return { items, ...computeTotals(items) };
    }

    case "CLEAR_CART":
      return initialState;

    default: {
      const exhaustiveCheck: never = action;
      return exhaustiveCheck;
    }
  }
}

// State and dispatch are split into separate contexts so a component that
// only dispatches actions (e.g. ProductCard's quick-add button) never
// re-renders when cart state changes: dispatch is referentially stable
// across renders (useReducer guarantees this), while state is a fresh
// object on every action. A component subscribed only to
// CartDispatchContext therefore never re-renders from a cart update.
const CartStateContext = createContext<CartState | null>(null);
const CartDispatchContext = createContext<Dispatch<CartAction> | null>(null);

export interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  return (
    <CartDispatchContext.Provider value={dispatch}>
      <CartStateContext.Provider value={state}>{children}</CartStateContext.Provider>
    </CartDispatchContext.Provider>
  );
}

// A context's provider and its consumer hooks belong in the same file, so
// the fast-refresh tradeoff below is intentional, not an oversight.
// eslint-disable-next-line react-refresh/only-export-components
export function useCartState(): CartState {
  const state = useContext(CartStateContext);
  if (!state) {
    throw new Error("useCartState must be used within a CartProvider");
  }
  return state;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCartDispatch(): Dispatch<CartAction> {
  const dispatch = useContext(CartDispatchContext);
  if (!dispatch) {
    throw new Error("useCartDispatch must be used within a CartProvider");
  }
  return dispatch;
}

// Convenience for components that genuinely read both (Cart, Checkout) —
// this still subscribes to both contexts, so components that only need one
// of the two should call useCartState/useCartDispatch directly instead of
// this, to get the re-render isolation that's the whole point of the split.
// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): { state: CartState; dispatch: Dispatch<CartAction> } {
  return { state: useCartState(), dispatch: useCartDispatch() };
}
