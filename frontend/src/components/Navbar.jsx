import { ShoppingCart, BarChart3 } from 'lucide-react';

export default function Navbar({
  currency,
  onCurrencyChange,
  cartCount,
  onOpenCart,
  activeView,
  onNavigateSection,
  onOpenStats
}) {
  const handleLinkClick = (e, sectionId) => {
    e.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FEE1B8]/95 backdrop-blur-sm border-b-[3px] border-[#303843]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, 'hero')}
          className="flex items-center gap-3 group focus:outline-none shrink-0"
          aria-label="Pulse Inicio"
        >
          <img
            src="/assets/PulseLogo.png"
            alt="Pulse Logo"
            className="h-10 sm:h-12 w-auto object-contain pixelated transition-transform group-hover:scale-105"
          />
        </a>

        <nav className="hidden lg:flex items-center gap-5 font-pixel text-xs tracking-tight">
          <a
            href="#hero"
            onClick={(e) => handleLinkClick(e, 'hero')}
            className="hover:text-[#E07A5F] transition-colors"
          >
            El Juego
          </a>
          <a
            href="#mecanicas"
            onClick={(e) => handleLinkClick(e, 'mecanicas')}
            className="hover:text-[#E07A5F] transition-colors"
          >
            Mecánicas
          </a>
          <a
            href="#ediciones"
            onClick={(e) => handleLinkClick(e, 'ediciones')}
            className="hover:text-[#E07A5F] transition-colors"
          >
            Ediciones
          </a>
          <a
            href="#galeria"
            onClick={(e) => handleLinkClick(e, 'galeria')}
            className="hover:text-[#E07A5F] transition-colors"
          >
            Galería
          </a>
          <button
            type="button"
            onClick={onOpenStats}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 border-2 transition-colors ${
              activeView === 'stats'
                ? 'bg-[#303843] text-[#FEE1B8] border-[#303843]'
                : 'bg-[#FFF3DF] text-[#303843] border-[#303843] hover:bg-[#E07A5F] hover:text-[#FFF3DF]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Estadísticas globales</span>
          </button>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenStats}
            className={`lg:hidden pixel-btn px-2.5 py-1.5 text-xs font-pixel inline-flex items-center gap-1.5 ${
              activeView === 'stats'
                ? 'bg-[#303843] text-[#FEE1B8]'
                : 'bg-[#FFF3DF] text-[#303843]'
            }`}
            aria-label="Estadísticas globales"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Estadísticas</span>
          </button>

          <div
            className="flex items-center bg-[#F4F1DE] border-[3px] border-[#303843] shadow-pixel-sm overflow-hidden"
            role="group"
            aria-label="Selector de moneda"
          >
            <button
              type="button"
              onClick={() => onCurrencyChange('CLP')}
              className={`px-2.5 py-1.5 text-xs font-pixel transition-colors ${
                currency === 'CLP'
                  ? 'bg-[#303843] text-[#FEE1B8]'
                  : 'text-[#303843] hover:bg-[#FFF3DF]'
              }`}
            >
              CLP
            </button>
            <button
              type="button"
              onClick={() => onCurrencyChange('USD')}
              className={`px-2.5 py-1.5 text-xs font-pixel transition-colors border-l-[2px] border-[#303843] ${
                currency === 'USD'
                  ? 'bg-[#303843] text-[#FEE1B8]'
                  : 'text-[#303843] hover:bg-[#FFF3DF]'
              }`}
            >
              USD
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="pixel-btn bg-[#E07A5F] text-[#FFF3DF] px-3.5 py-2 flex items-center gap-2 text-xs sm:text-sm font-pixel"
            aria-label="Abrir carrito de compras"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">Carrito</span>
            <span className="bg-[#303843] text-[#FEE1B8] px-1.5 py-0.5 text-xs leading-none">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
