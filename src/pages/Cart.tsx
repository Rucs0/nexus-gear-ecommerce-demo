import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "../context/CartContext";
import QuantityStepper from "../components/QuantityStepper";
import { Button } from "../components/ui/button";

function Cart() {
  const { state, dispatch } = useCart();

  if (state.items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-white">Your cart is empty</h1>
        <p className="mt-2 text-slate-400">Add something from the shop to see it here.</p>
        <Button asChild size="lg" className="mt-6 rounded-full px-8">
          <Link to="/shop">Browse the shop</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-4xl font-bold text-white">Cart</h1>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <ul className="space-y-4 lg:col-span-2">
          {state.items.map((item) => {
            const lineKey = `${item.product.id}-${item.selectedVariant.color}`;
            return (
              <li
                key={lineKey}
                className="flex gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4"
              >
                <Link
                  to={`/product/${item.product.id}`}
                  className="size-24 shrink-0 overflow-hidden rounded-lg bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                >
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link
                        to={`/product/${item.product.id}`}
                        className="rounded-sm font-semibold text-white hover:text-indigo-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-sm text-slate-400">{item.selectedVariant.color}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        dispatch({
                          type: "REMOVE_ITEM",
                          payload: { productId: item.product.id, variantColor: item.selectedVariant.color },
                        });
                        toast(`Removed ${item.product.name} from cart`);
                      }}
                      aria-label={`Remove ${item.product.name} (${item.selectedVariant.color})`}
                      className="rounded-sm text-slate-500 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                    >
                      <X className="size-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <QuantityStepper
                      quantity={item.quantity}
                      onChange={(quantity) =>
                        dispatch({
                          type: "UPDATE_QUANTITY",
                          payload: {
                            productId: item.product.id,
                            variantColor: item.selectedVariant.color,
                            quantity,
                          },
                        })
                      }
                    />
                    <span className="font-semibold text-white">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="h-fit space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">Order summary</h2>
          <div className="flex justify-between text-sm text-slate-400">
            <span>Subtotal ({state.totalItems} item{state.totalItems === 1 ? "" : "s"})</span>
            <span className="text-white">${state.totalPrice.toFixed(2)}</span>
          </div>
          <p className="text-xs text-slate-500">Shipping and taxes calculated at checkout.</p>

          <Button asChild size="lg" className="w-full rounded-full py-6 text-base">
            <Link to="/checkout">Proceed to Checkout</Link>
          </Button>

          <button
            type="button"
            onClick={() => {
              dispatch({ type: "CLEAR_CART" });
              toast("Cart cleared");
            }}
            className="w-full rounded-sm text-center text-sm text-slate-500 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            Clear cart
          </button>
        </aside>
      </div>
    </div>
  );
}

export default Cart;
