import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Loading } from "./components/StateViews";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Cart from "./pages/Cart";

const Checkout = lazy(() => import("./pages/Checkout"));
const About = lazy(() => import("./pages/About"));
const Location = lazy(() => import("./pages/Location"));
const NotFound = lazy(() => import("./pages/NotFound"));
const OrderLookup = lazy(() => import("./pages/Order").then((m) => ({ default: m.OrderLookup })));
const OrderStatusPage = lazy(() => import("./pages/Order").then((m) => ({ default: m.OrderStatusPage })));
const Admin = lazy(() => import("./pages/Admin"));

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="admin/*" element={<Admin />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="cardapio" element={<Menu />} />
          <Route path="carrinho" element={<Cart />} />
          <Route path="finalizar" element={<Checkout />} />
          <Route path="pedido" element={<OrderLookup />} />
          <Route path="pedido/:id" element={<OrderStatusPage />} />
          <Route path="sobre" element={<About />} />
          <Route path="localizacao" element={<Location />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
