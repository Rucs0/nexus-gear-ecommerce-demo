import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { CartProvider } from "./context/CartContext";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import DocsLayout from "./pages/docs/DocsLayout";
import DocsPage from "./pages/docs/DocsPage";
import { Toaster } from "./components/ui/sonner";

function App() {
  return (
    // CartProvider wraps the router (not the other way around) so every
    // route — and the Header's badge, which sits outside any single page —
    // shares the exact same cart state via context.
    <CartProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
          </Route>
          {/* Docs get their own layout (sidebar + content), not the storefront Layout */}
          <Route path="/docs" element={<DocsLayout />}>
            <Route index element={<Navigate to="/docs/overview" replace />} />
            <Route path=":slug" element={<DocsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster />
    </CartProvider>
  );
}

export default App;
