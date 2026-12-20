"use client";
import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LetsTalkContactSection from "@/components/LetsTalkContactSection";
import WishlistDrawer from "@/components/WishlistDrawer";
import CartDrawer from "@/components/CartDrawer";
import SearchModal from "@/components/SearchModal";
import ProductModal from "@/components/ProductModal";
import CommissionModal from "@/components/CommissionModal";
import MobileBottomNav from "@/components/MobileBottomNav";
import { AuthProvider } from "@/context/AuthContext";
import LoginModal from "@/components/LoginModal";
import { subscribeLiveSync } from "@/lib/liveSync";

export const StoreContext = React.createContext({});
export const useStore = () => React.useContext(StoreContext);

export default function StoreProvider({ children }) {
  const pathname = usePathname();
  const isOwnerPortal = pathname?.startsWith('/admin');
  const isHomepage = pathname === '/';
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
  const [cartNotice, setCartNotice] = useState("");

  // Connect and synchronize Bag & Wishlist items with their live Shop Product profile
  useEffect(() => {
    if (!isLoaded) return;

    const syncWithShopCatalog = () => {
      fetch("/api/public/shop/products", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (!data?.success || !Array.isArray(data.products) || data.products.length === 0) return;
          const liveProducts = data.products;

          const findLiveMatch = (savedItem) => {
            if (!savedItem) return null;
            return (
              liveProducts.find((p) => p.id === savedItem.id) ||
              (savedItem.slug && liveProducts.find((p) => p.slug === savedItem.slug)) ||
              liveProducts.find(
                (p) =>
                  p.title?.trim().toLowerCase() ===
                  (savedItem.name || savedItem.title || "").trim().toLowerCase()
              ) ||
              null
            );
          };

          const mergeWithLive = (item, live) => {
            if (!live) return item;
            const maxStock = Number(live.stock) > 0 ? Number(live.stock) : 50;
            const prevQty = Math.max(1, Number(item.quantity) || 1);
            return {
              ...item,
              id: live.id,
              slug: live.slug,
              name: live.title,
              title: live.title,
              category: live.category || live.artStyleName || item.category,
              artist: live.artisanName || item.artist,
              artisanId: live.artisanId || item.artisanId,
              artisanName: live.artisanName || item.artisanName,
              artisanLocation: live.artisanLocation || item.artisanLocation,
              price: Number(live.price) || Number(item.price) || 0,
              formattedPrice: live.formattedPrice || item.formattedPrice,
              image: live.images?.[0] || item.image || "/logo.png",
              images: live.images?.length ? live.images : item.images,
              medium: live.medium || item.medium,
              dimensions: live.dimensions || item.dimensions,
              stock: live.stock,
              isOutOfStock: Boolean(live.isOutOfStock),
              acceptsMadeToOrder: live.acceptsMadeToOrder !== false,
              ...(item.quantity !== undefined ? { quantity: Math.min(maxStock, prevQty) } : {}),
            };
          };

          setCart((prev) => {
            if (!Array.isArray(prev) || prev.length === 0) return prev;
            const deduped = [];
            for (const entry of prev) {
              const merged = mergeWithLive(entry, findLiveMatch(entry));
              const existingIdx = deduped.findIndex((x) => x.id === merged.id);
              if (existingIdx > -1) {
                const maxStock = Number(merged.stock) > 0 ? Number(merged.stock) : 50;
                deduped[existingIdx] = {
                  ...merged,
                  quantity: Math.min(maxStock, (deduped[existingIdx].quantity || 1) + (merged.quantity || 1)),
                };
              } else {
                deduped.push(merged);
              }
            }
            return deduped;
          });

          setWishlist((prev) => {
            if (!Array.isArray(prev) || prev.length === 0) return prev;
            const deduped = [];
            for (const entry of prev) {
              const merged = mergeWithLive(entry, findLiveMatch(entry));
              if (!deduped.some((x) => x.id === merged.id)) {
                deduped.push(merged);
              }
            }
            return deduped;
          });
        })
        .catch(() => {});
    };

    syncWithShopCatalog();
    return subscribeLiveSync(["shop", "all"], syncWithShopCatalog);
  }, [isLoaded]);

  const isSameProduct = (a, b) => {
    if (!a || !b) return false;
    if (a.id && b.id && a.id === b.id) return true;
    if (a.slug && b.slug && a.slug === b.slug) return true;
    const nameA = (a.name || a.title || "").trim().toLowerCase();
    const nameB = (b.name || b.title || "").trim().toLowerCase();
    return Boolean(nameA && nameB && nameA === nameB);
  };

  const handleToggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => isSameProduct(item, product));
      if (exists) {
        return prev.filter((item) => !isSameProduct(item, product));
      } else {
        return [
          ...prev,
          {
            ...product,
            name: product.name || product.title || "Original Artwork",
            image: product.image || product.images?.[0] || "/logo.png",
            artist: product.artist || product.artisanName || "Artiste Viva Artisan",
            price: Number(product.price) || 0,
          },
        ];
      }
    });
  };

  const handleRemoveWishlist = (productId) => {
    setWishlist((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleAddToCart = (product, addQty = 1) => {
    if (!product || product.isOutOfStock) return;
    const requestedAdd = Math.max(1, Math.floor(Number(addQty) || 1));
    let hitMaxStockMsg = "";
    setCart((prev) => {
      const existingIndex = prev.findIndex((item) => isSameProduct(item, product));
      if (existingIndex > -1) {
        return prev.map((item, idx) => {
          if (idx !== existingIndex) return item;
          const rawStock = Number(item.stock ?? product.stock);
          const maxStock = rawStock > 0 ? rawStock : 50;
          const currentQty = Math.max(1, Number(item.quantity) || 1);
          const desiredQty = currentQty + requestedAdd;
          const nextQty = Math.min(maxStock, desiredQty);
          if (desiredQty > maxStock) {
            const label = product.name || product.title || item.name || "this piece";
            hitMaxStockMsg = `Only ${maxStock} ${maxStock === 1 ? "piece" : "pieces"} available in stock for "${label}" (maximum ${maxStock} in bag).`;
          }
          return {
            ...item,
            id: product.id || item.id,
            slug: product.slug || item.slug,
            name: product.name || product.title || item.name || "Original Artwork",
            image: product.image || product.images?.[0] || item.image || "/logo.png",
            artist: product.artist || product.artisanName || item.artist || "Artiste Viva Artisan",
            price: Number(product.price ?? item.price) || 0,
            stock: product.stock ?? item.stock,
            quantity: nextQty,
          };
        });
      }
      const rawStock = Number(product.stock);
      const maxStock = rawStock > 0 ? rawStock : 50;
      const clampedQty = Math.min(maxStock, requestedAdd);
      if (requestedAdd > maxStock) {
        const label = product.name || product.title || "this piece";
        hitMaxStockMsg = `Only ${maxStock} ${maxStock === 1 ? "piece" : "pieces"} available in stock for "${label}".`;
      }
      return [
        ...prev,
        {
          ...product,
          name: product.name || product.title || "Original Artwork",
          image: product.image || product.images?.[0] || "/logo.png",
          artist: product.artist || product.artisanName || "Artiste Viva Artisan",
          price: Number(product.price) || 0,
          quantity: clampedQty,
        },
      ];
    });
    setCartNotice(hitMaxStockMsg);
    setWishlistOpen(false);
    setCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId, newQuantity) => {
    const targetQty = Math.floor(Number(newQuantity) || 0);
    let hitMaxMsg = "";
    setCart((prev) => {
      if (targetQty <= 0) {
        return prev.filter((item) => item.id !== productId);
      }
      return prev.map((item) => {
        if (item.id !== productId) return item;
        const rawStock = Number(item.stock);
        const maxStock = rawStock > 0 ? rawStock : 50;
        if (targetQty > maxStock) {
          hitMaxMsg = `Only ${maxStock} ${maxStock === 1 ? "piece" : "pieces"} available in stock for "${item.name || item.title}".`;
        }
        return { ...item, quantity: Math.min(maxStock, Math.max(1, targetQty)) };
      });
    });
    setCartNotice(hitMaxMsg);
  };

  const handleRemoveCartItem = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  // Clone children to pass props (since many pages expect wishlist, cart props)
  // In Next.js App Router, layout children are Server Components usually, so we can't clone element easily.
  // We should pass these via Context instead. But for a quick migration, let's just make the App use React Context.

  const cartCount = cart.reduce((acc, item) => acc + (item.quantity || 1), 0);

  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col justify-between overflow-x-hidden pb-16 lg:pb-0">
        <Header
          activeNav={activeNav}
          setActiveNav={setActiveNav}
          wishlistCount={wishlist.length}
          cartCount={cartCount}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenWishlist={() => setWishlistOpen(true)}
          onOpenCart={() => setCartOpen(true)}
          onOpenCommission={() => setCommissionOpen(true)}
        />

        <div className="flex-1">
          <StoreContext.Provider value={{
            wishlist, cart, cartCount, onOpenCart: () => setCartOpen(true), handleToggleWishlist, handleAddToCart, handleUpdateCartQuantity, handleRemoveCartItem, setSelectedProduct, setCommissionOpen
          }}>
            {children}
          </StoreContext.Provider>
        </div>

        {isHomepage && <LetsTalkContactSection />}

        <Footer />

        {/* Modern Thumb-Friendly Mobile Bottom Navigation Bar */}
        <MobileBottomNav
          wishlistCount={wishlist.length}
          cartCount={cartCount}
          onOpenWishlist={() => setWishlistOpen(true)}
          onOpenCart={() => setCartOpen(true)}
        />

        <WishlistDrawer
          isOpen={wishlistOpen}
          onClose={() => setWishlistOpen(false)}
          wishlist={wishlist}
          onRemoveWishlist={handleRemoveWishlist}
          onAddToCart={handleAddToCart}
        />

        <CartDrawer
          isOpen={cartOpen}
          onClose={() => {
            setCartNotice("");
            setCartOpen(false);
          }}
          cart={cart}
          cartNotice={cartNotice}
          onClearCartNotice={() => setCartNotice("")}
          onUpdateQuantity={handleUpdateCartQuantity}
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

        {/* Global Login Popup */}
        <LoginModal />
      </div>
    </AuthProvider>
  );
}


