import { lazy, Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Header from "./components/Header";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import AddedNotice from "./components/AddedNotice";
import { FloatingWhatsApp } from "./components/WhatsApp";
import Home from "./pages/Home";
import Caravans from "./pages/Caravans";
import CaravanDetail from "./pages/CaravanDetail";
import Services from "./pages/Services";
import SellYourCaravan from "./pages/SellYourCaravan";
import Gallery from "./pages/Gallery";
import Reviews from "./pages/Reviews";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Basket from "./pages/Basket";
import Checkout from "./pages/Checkout";
import OrderConfirmed from "./pages/OrderConfirmed";
import Credits from "./pages/Credits";
import NotFound from "./pages/NotFound";

const AdminApp = lazy(() => import("./admin/AdminApp"));

function Page({ children }: { children: React.ReactNode }) {
  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
        {children}
      </motion.div>
      {/* curtain wipe between pages */}
      <motion.div className="pointer-events-none fixed inset-0 z-[90] origin-bottom bg-forest" initial={{ scaleY: 1 }} animate={{ scaleY: 0 }} exit={{ scaleY: 0 }} transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }} />
      <motion.div className="pointer-events-none fixed inset-0 z-[90] origin-top bg-brass" initial={{ scaleY: 0 }} animate={{ scaleY: 0 }} exit={{ scaleY: 1 }} transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }} />
    </>
  );
}

export default function App() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);
  if (location.pathname === "/admin" || location.pathname.startsWith("/admin/")) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-cream" />}>
        <Routes>
          <Route path="/admin/*" element={<AdminApp />} />
        </Routes>
      </Suspense>
    );
  }
  const routes: [string, React.ReactNode][] = [
    ["/", <Home />],
    ["/caravans-for-sale", <Caravans />],
    ["/caravans-for-sale/:slug", <CaravanDetail />],
    ["/services", <Services />],
    ["/sell-your-caravan", <SellYourCaravan />],
    ["/gallery", <Gallery />],
    ["/reviews", <Reviews />],
    ["/about-us", <About />],
    ["/contact-us", <Contact />],
    ["/basket", <Basket />],
    ["/checkout", <Checkout />],
    ["/order-confirmed", <OrderConfirmed />],
    ["/photo-credits", <Credits />],
    ["*", <NotFound />],
  ];
  return (
    <>
      <Header />
      <CartDrawer />
      <AddedNotice />
      <FloatingWhatsApp />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {routes.map(([path, el]) => <Route key={path} path={path} element={<Page>{el}</Page>} />)}
        </Routes>
      </AnimatePresence>
      <Footer />
    </>
  );
}
