import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useCart } from "../context/CartContext";
import FormField from "../components/FormField";
import { Button } from "../components/ui/button";

interface CheckoutFormValues {
  name: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
}

type CheckoutFormErrors = Partial<Record<keyof CheckoutFormValues, string>>;

const initialValues: CheckoutFormValues = {
  name: "",
  email: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  cardNumber: "",
  expiry: "",
  cvc: "",
};

function validate(values: CheckoutFormValues): CheckoutFormErrors {
  const errors: CheckoutFormErrors = {};

  if (!values.name.trim()) errors.name = "Name is required.";

  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email address.";

  if (!values.address.trim()) errors.address = "Address is required.";
  if (!values.city.trim()) errors.city = "City is required.";
  if (!values.state.trim()) errors.state = "State is required.";

  if (!/^\d{5}(-\d{4})?$/.test(values.zip.trim())) errors.zip = "Enter a valid ZIP code.";

  if (!/^\d{16}$/.test(values.cardNumber.replace(/\s/g, ""))) {
    errors.cardNumber = "Enter a 16-digit card number.";
  }

  const expiryValue = values.expiry.trim();
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiryValue)) {
    errors.expiry = "Use MM/YY format.";
  } else {
    const [monthStr, yearStr] = expiryValue.split("/");
    const month = Number(monthStr);
    const year = 2000 + Number(yearStr);
    // A card is valid through the last instant of its expiry month, so
    // compare against the end of that month, not its first day.
    const expiryEnd = new Date(year, month, 0, 23, 59, 59, 999);
    if (expiryEnd < new Date()) errors.expiry = "This card has expired.";
  }

  if (!/^\d{3,4}$/.test(values.cvc.trim())) errors.cvc = "Enter a valid CVC.";

  return errors;
}

function Checkout() {
  const { state, dispatch } = useCart();

  // Form state is page-local UI state (plain useState), same as the Shop
  // filters — nothing outside this page reads or writes it. It's a
  // different kind of state from the cart, which is why it doesn't live in
  // CartContext even though this page also reads cart state via useCart().
  const [values, setValues] = useState<CheckoutFormValues>(initialValues);
  const [errors, setErrors] = useState<CheckoutFormErrors>({});
  const [orderTotal, setOrderTotal] = useState<number | null>(null);

  const handleChange =
    (field: keyof CheckoutFormValues) =>
    (event: ChangeEvent<HTMLInputElement>): void => {
      setValues((prev) => ({ ...prev, [field]: event.target.value }));
      // Clear a field's error the moment it's edited, rather than leaving
      // a stale "required" message under text the user already fixed —
      // full validation still re-runs at submit as the final check.
      setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
    };

  const handleSubmit = async (event: FormEvent): Promise<void> => {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    // Capture the total before clearing — CLEAR_CART resets totalPrice to
    // 0, and the success screen still needs to say what was "charged".
    setOrderTotal(state.totalPrice);
    dispatch({ type: "CLEAR_CART" });
    toast.success("Order placed!", {
      description: `Your order totaling $${state.totalPrice.toFixed(2)} is confirmed.`,
    });

    // The confirmation email is best-effort: a demo store's checkout still
    // "succeeds" for the user even if the email fails to send (e.g. no
    // RESEND_API_KEY configured yet), so failures are logged, not shown.
    try {
      const response = await fetch("/api/send-order-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: values.email,
          customerName: values.name,
          orderTotal: state.totalPrice,
          items: state.items.map((item) => ({
            name: item.product.name,
            variant: item.selectedVariant.color,
            quantity: item.quantity,
            lineTotal: item.product.price * item.quantity,
          })),
        }),
      });
      if (!response.ok) {
        console.error("Order confirmation email failed:", await response.text());
      }
    } catch (error) {
      console.error("Order confirmation email failed:", error);
    }
  };

  if (orderTotal !== null) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-white">Order confirmed</h1>
        <p className="mt-2 text-slate-400">
          Thanks{values.name ? `, ${values.name}` : ""} — your order totaling ${orderTotal.toFixed(2)} is on
          its way. A confirmation has been sent to {values.email}.
        </p>
        <Button asChild size="lg" className="mt-6 rounded-full px-8">
          <Link to="/shop">Continue shopping</Link>
        </Button>
      </div>
    );
  }

  if (state.items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-white">Nothing to check out</h1>
        <p className="mt-2 text-slate-400">Your cart is empty — add something before checking out.</p>
        <Button asChild size="lg" className="mt-6 rounded-full px-8">
          <Link to="/shop">Browse the shop</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="text-4xl font-bold text-white">Checkout</h1>

      <form onSubmit={handleSubmit} noValidate className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">Contact &amp; shipping</h2>
            <FormField
              id="name"
              label="Full name"
              autoComplete="name"
              value={values.name}
              onChange={handleChange("name")}
              error={errors.name}
            />
            <FormField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={handleChange("email")}
              error={errors.email}
            />
            <FormField
              id="address"
              label="Address"
              autoComplete="street-address"
              value={values.address}
              onChange={handleChange("address")}
              error={errors.address}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                id="city"
                label="City"
                autoComplete="address-level2"
                value={values.city}
                onChange={handleChange("city")}
                error={errors.city}
              />
              <FormField
                id="state"
                label="State"
                autoComplete="address-level1"
                value={values.state}
                onChange={handleChange("state")}
                error={errors.state}
              />
              <FormField
                id="zip"
                label="ZIP code"
                autoComplete="postal-code"
                maxLength={10}
                value={values.zip}
                onChange={handleChange("zip")}
                error={errors.zip}
              />
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-lg font-semibold text-white">Payment</h2>
            <p className="text-xs text-slate-500">
              This is a demo store — no real payment is processed and no card data is transmitted anywhere.
            </p>
            <FormField
              id="cardNumber"
              label="Card number"
              inputMode="numeric"
              placeholder="4242 4242 4242 4242"
              autoComplete="cc-number"
              maxLength={19}
              value={values.cardNumber}
              onChange={handleChange("cardNumber")}
              error={errors.cardNumber}
            />
            <div className="grid grid-cols-2 gap-4">
              <FormField
                id="expiry"
                label="Expiry (MM/YY)"
                placeholder="MM/YY"
                autoComplete="cc-exp"
                maxLength={5}
                value={values.expiry}
                onChange={handleChange("expiry")}
                error={errors.expiry}
              />
              <FormField
                id="cvc"
                label="CVC"
                inputMode="numeric"
                placeholder="123"
                autoComplete="cc-csc"
                maxLength={4}
                value={values.cvc}
                onChange={handleChange("cvc")}
                error={errors.cvc}
              />
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">Order summary</h2>
          <ul className="space-y-3">
            {state.items.map((item) => (
              <li
                key={`${item.product.id}-${item.selectedVariant.color}`}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-slate-800">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-white">{item.product.name}</p>
                    <p className="text-slate-500">
                      {item.selectedVariant.color} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-white">${(item.product.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>

          <div className="flex justify-between border-t border-slate-800 pt-4 text-sm text-slate-400">
            <span>Subtotal ({state.totalItems} item{state.totalItems === 1 ? "" : "s"})</span>
            <span className="text-white">${state.totalPrice.toFixed(2)}</span>
          </div>
          <p className="text-xs text-slate-500">Shipping and taxes calculated at checkout.</p>

          <Button type="submit" size="lg" className="w-full rounded-full py-6 text-base">
            Place order
          </Button>
        </aside>
      </form>
    </div>
  );
}

export default Checkout;
