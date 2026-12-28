import { Route, Routes } from 'react-router-dom';
import Layout from './Layout.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import { CartPage, CheckoutPage, ResultPage } from './pages/Checkout.jsx';
import { AccountPage, LoginPage, RegisterPage, WishlistPage, TrackPage } from './pages/Account.jsx';
import { AboutPage, BridePage, ContactPage, FaqPage, NotFound, ShippingPage } from './pages/Static.jsx';
import Admin from './admin/Admin.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<Admin />} />
      <Route
        path="*"
        element={
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/search" element={<Shop />} />
              <Route path="/category/:slug" element={<Shop mode="category" />} />
              <Route path="/product/:slug" element={<Product />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/checkout/result" element={<ResultPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/track" element={<TrackPage />} />
              <Route path="/bride" element={<BridePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/shipping" element={<ShippingPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        }
      />
    </Routes>
  );
}
