import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "./contexts/CartContext";
import ErrorBoundary from "./components/ErrorBoundary";
import LoadFailed from "./components/LoadFailed";
import ScrollPosition from "./components/ScrollPosition";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Auth from "./pages/Auth";
import Menu from "./pages/Menu";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Payment from "./pages/Payment";
import OrderPayment from "./pages/OrderPayment";
import OrderHistory from "./pages/OrderHistory";
import ChangePassword from "./pages/ChangePassword";

// Loaded on demand: most visitors never need the 3D code.
const Mix = lazy(() => import("./pages/Mix"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CartProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollPosition />
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/menu" element={<Menu />} />
            <Route
              path="/mix"
              element={
                <ErrorBoundary fallback={<LoadFailed />}>
                  <Suspense fallback={<div className="min-h-screen bg-white" />}>
                    <Mix />
                  </Suspense>
                </ErrorBoundary>
              }
            />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/orders/:orderId/payment" element={<OrderPayment />} />
            <Route path="/order-history" element={<OrderHistory />} />
            <Route path="/change-password" element={<ChangePassword />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

