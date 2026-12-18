import { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar.jsx';
import HeroSection from './components/HeroSection.jsx';
import FeaturesSection from './components/FeaturesSection.jsx';
import GallerySection from './components/GallerySection.jsx';
import CatalogSection from './components/CatalogSection.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import GlobalStatsView from './components/GlobalStatsView.jsx';
import { FALLBACK_PRODUCTS } from './data/fallbackProducts.js';

export default function App() {
  const [activeView, setActiveView] = useState('home');
  const [currency, setCurrency] = useState('CLP');
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [apiConnected, setApiConnected] = useState(false);

  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(null);

  const [interests, setInterests] = useState(['narrative']);
  const [recommendation, setRecommendation] = useState(null);
  const [isRecLoading, setIsRecLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const res = await fetch('/api/products');
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        if (active && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
          setApiConnected(true);
        }
      } catch {
        if (active) {
          setProducts(FALLBACK_PRODUCTS);
          setApiConnected(false);
        }
      } finally {
        if (active) setIsLoadingProducts(false);
      }
    }
    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const fetchRecommendation = useCallback(
    async (nextCartItems, nextInterests, selectedProductId = null) => {
      setIsRecLoading(true);
      try {
        const res = await fetch('/api/recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            selectedProductId,
            cartProductIds: nextCartItems.map((i) => i.id),
            interests: nextInterests
          })
        });
        if (!res.ok) throw new Error('Recommendation error');
        const data = await res.json();
        setRecommendation(data);
      } catch {
        // Local graceful fallback if backend isn't running
        const hasDeluxe = nextCartItems.some((i) => i.id === 'deluxe');
        const fallbackTarget = hasDeluxe
          ? products.find((p) => p.id === 'supporter')
          : products.find((p) => p.id === 'deluxe');
        if (fallbackTarget) {
          setRecommendation({
            segment: 'Explorador Narrativo',
            reason:
              'Incluye la Banda Sonora Original y el Artbook Digital para profundizar en cada decisión.',
            recommendedProduct: {
              id: fallbackTarget.id,
              name: fallbackTarget.name,
              priceClp: fallbackTarget.priceClp,
              priceUsd: fallbackTarget.priceUsd
            }
          });
        }
      } finally {
        setIsRecLoading(false);
      }
    },
    [products]
  );

  useEffect(() => {
    if (isCartOpen) {
      fetchRecommendation(cartItems, interests);
    }
  }, [isCartOpen, cartItems, interests, fetchRecommendation]);

  const handleTrackInterest = (interestKey) => {
    setInterests((prev) =>
      prev.includes(interestKey)
        ? prev.filter((item) => item !== interestKey)
        : [...prev, interestKey]
    );
  };

  const handleAddToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleBuyNow = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) return prev;
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      setCartItems((prev) => prev.filter((item) => item.id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleRemoveItem = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const handleAddRecommended = (productId) => {
    const target = products.find((p) => p.id === productId);
    if (target) handleAddToCart(target);
  };

  const handleOpenStats = () => {
    setActiveView('stats');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHome = () => {
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (sectionId) => {
    if (activeView !== 'home') {
      setActiveView('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FEE1B8] text-[#303843]">
      <Navbar
        currency={currency}
        onCurrencyChange={setCurrency}
        cartCount={totalCount}
        onOpenCart={() => setIsCartOpen(true)}
        activeView={activeView}
        onNavigateSection={handleNavigateSection}
        onOpenStats={handleOpenStats}
      />

      <main className="flex-1">
        {activeView === 'stats' ? (
          <GlobalStatsView onBack={handleBackToHome} />
        ) : (
          <>
            <HeroSection onOpenGameplayPreview={() => setGalleryIndex(0)} />

            <FeaturesSection
              onTrackInterest={handleTrackInterest}
              activeInterests={interests}
            />

            <GallerySection
              selectedIndex={galleryIndex}
              onSelectIndex={setGalleryIndex}
              onTrackInterest={handleTrackInterest}
            />

            <CatalogSection
              products={products}
              currency={currency}
              isLoading={isLoadingProducts}
              apiConnected={apiConnected}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
            />
          </>
        )}
      </main>

      <footer className="bg-[#303843] text-[#FEE1B8] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="font-pixel text-sm">PULSE - pulsegame.cl</p>
            <p className="font-retro text-base text-[#FEE1B8]/75 mt-1">
              Plataforma E-Commerce D2C Headless · React + Node.js + SQLite
            </p>
          </div>
          <p className="font-retro text-base text-[#FEE1B8]/75">
            © {new Date().getFullYear()} Invader Rat. Venta directa sin
            intermediarios.
          </p>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        currency={currency}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        recommendation={recommendation}
        isRecLoading={isRecLoading}
        onAddRecommended={handleAddRecommended}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        currency={currency}
        playerSegment={recommendation?.segment}
        onOrderSuccess={() => setCartItems([])}
      />
    </div>
  );
}
