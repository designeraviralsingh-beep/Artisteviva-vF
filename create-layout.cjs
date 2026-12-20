const fs = require('fs');

const layoutContent = `import '../index.css';
import StoreProvider from './StoreProvider';
import Header from '../components/Header';
import Footer from '../components/Footer';

export const metadata = {
  title: 'Artiste Viva | Art × Artists × You',
  description: 'Premium Handmade Art & Custom Commissions',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400;1,600&family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Playfair+Display:ital,wght@0,400..800;1,400..800&family=Inter:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Source+Sans+3:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#080807] text-[#F1E3D0] antialiased selection:bg-[#D7B37A] selection:text-[#080807]">
        <StoreProvider>
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
`;

fs.writeFileSync('src/app/layout.jsx', layoutContent);

const storeProviderContent = `"use client";
import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import WishlistDrawer from "../components/WishlistDrawer";
import CartDrawer from "../components/CartDrawer";
import SearchModal from "../components/SearchModal";
import ProductModal from "../components/ProductModal";
import CommissionModal from "../components/CommissionModal";

export default function StoreProvider({ children }) {
  const [activeNav, setActiveNav] = useState("discover");
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedWishlist = localStorage.getItem("artisteviva_wishlist");
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    
    const savedCart = localStorage.getItem("artisteviva_cart");
    if (savedCart) setCart(JSON.parse(savedCart));
    
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) localStorage.setItem("artisteviva_wishlist", JSON.stringify(wishlist));
  }, [wishlist, isLoaded]);

  useEffect(() => {
    if (isLoaded) localStorage.setItem("artisteviva_cart", JSON.stringify(cart));
  }, [cart, isLoaded]);

  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [commissionOpen, setCommissionOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleToggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        return prev.filter((item) => item.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  const handleRemoveWishlist = (productId) => {
    setWishlist((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === product.id);
      if (existingIndex > -1) {
        const copy = [...prev];
        copy[existingIndex].quantity = (copy[existingIndex].quantity || 1) + 1;
        return copy;
      } else {
        return [...prev, { ...product, quantity: 1 }];
      }
    });
    setCartOpen(true);
  };

  const handleRemoveCartItem = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  // Clone children to pass props (since many pages expect wishlist, cart props)
  // In Next.js App Router, layout children are Server Components usually, so we can't clone element easily.
  // We should pass these via Context instead. But for a quick migration, let's just make the App use React Context.

  return (
    <div className="min-h-screen flex flex-col justify-between overflow-x-hidden">
      <Header
        activeNav={activeNav}
        setActiveNav={setActiveNav}
        wishlistCount={wishlist.length}
        cartCount={cart.reduce((acc, item) => acc + (item.quantity || 1), 0)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenCommission={() => setCommissionOpen(true)}
      />

      <div className="flex-1">
        <StoreContext.Provider value={{
          wishlist, handleToggleWishlist, handleAddToCart, setSelectedProduct, setCommissionOpen
        }}>
          {children}
        </StoreContext.Provider>
      </div>

      <Footer />

      <WishlistDrawer
        isOpen={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlist={wishlist}
        onRemoveWishlist={handleRemoveWishlist}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onRemoveCartItem={handleRemoveCartItem}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(prod) => setSelectedProduct(prod)}
      />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        wishlist={wishlist}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onOpenCommission={() => setCommissionOpen(true)}
      />

      <CommissionModal
        isOpen={commissionOpen}
        onClose={() => setCommissionOpen(false)}
      />
    </div>
  );
}

export const StoreContext = React.createContext({});
export const useStore = () => React.useContext(StoreContext);
`;

fs.writeFileSync('src/app/StoreProvider.jsx', storeProviderContent);

console.log('Created layout and store provider');
