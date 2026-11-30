import { Check, ShoppingBag, Star, Zap } from 'lucide-react';
import { formatPrice } from '../utils/currency.js';

export default function CatalogSection({
  products,
  currency,
  isLoading,
  apiConnected,
  onAddToCart,
  onBuyNow
}) {
  return (
    <section
      id="ediciones"
      className="py-16 border-b-[3px] border-[#303843] bg-[#FFF3DF]/60"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="font-pixel text-xs uppercase tracking-widest text-[#E07A5F]">
              // TIENDA DIRECTA D2C (SIN INTERMEDIARIOS)
            </span>
            <h2 className="font-pixel text-2xl sm:text-3xl mt-2 text-[#303843]">
              Elige tu edición de Pulse
            </h2>
            <p className="font-retro text-xl mt-2 text-[#303843]/85">
              Todas las ediciones incluyen Steam Key única y descarga directa
              DRM-Free al instante.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F4F1DE] border-[3px] border-[#303843] text-xs font-pixel self-start">
            <span
              className={`w-2.5 h-2.5 inline-block border border-[#303843] ${
                apiConnected ? 'bg-emerald-500' : 'bg-[#E07A5F]'
              }`}
            />
            <span>
              {apiConnected
                ? 'Catálogo SQLite en vivo'
                : 'Modo vista previa local'}
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="pixel-card p-6 h-96 animate-pulse bg-[#F4F1DE]"
              />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-8 items-stretch">
            {products.map((product) => {
              const isPopular = product.isPopular;
              return (
                <article
                  key={product.id}
                  className={`relative flex flex-col justify-between p-6 border-[3px] border-[#303843] shadow-pixel transition-transform hover:-translate-y-1 ${
                    isPopular
                      ? 'bg-[#FFF3DF] ring-4 ring-[#E07A5F]'
                      : 'bg-[#F4F1DE]'
                  }`}
                >
                  {product.badge && (
                    <div
                      className={`absolute -top-4 right-4 px-3 py-1 border-[3px] border-[#303843] shadow-pixel-sm font-pixel text-xs flex items-center gap-1 ${
                        isPopular
                          ? 'bg-[#E07A5F] text-[#FFF3DF]'
                          : 'bg-[#3D5A80] text-[#FFF3DF]'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{product.badge}</span>
                    </div>
                  )}

                  <div>
                    <p className="font-pixel text-xs text-[#3D5A80] uppercase">
                      {product.subtitle}
                    </p>
                    <h3 className="font-pixel text-xl mt-1 text-[#303843]">
                      {product.name}
                    </h3>

                    <div className="my-4 pb-4 border-b-[3px] border-[#303843]/20">
                      <span className="font-pixel text-2xl sm:text-3xl text-[#303843]">
                        {formatPrice(
                          product.priceClp,
                          product.priceUsd,
                          currency
                        )}
                      </span>
                      <span className="block font-retro text-base text-[#303843]/70 mt-1">
                        Pago único · Entrega digital inmediata
                      </span>
                    </div>

                    <p className="font-retro text-lg text-[#303843]/90 mb-5">
                      {product.description}
                    </p>

                    <ul className="space-y-2.5 mb-8">
                      {product.features.map((feat, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 font-retro text-lg leading-tight"
                        >
                          <Check className="w-5 h-5 text-[#E07A5F] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onBuyNow(product)}
                      className={`pixel-btn w-full py-3 px-4 font-pixel text-sm flex items-center justify-center gap-2 ${
                        isPopular
                          ? 'bg-[#E07A5F] text-[#FFF3DF]'
                          : 'bg-[#303843] text-[#FEE1B8]'
                      }`}
                    >
                      <Zap className="w-4 h-4" />
                      Comprar Ahora
                    </button>

                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      className="pixel-btn w-full py-2.5 px-4 bg-[#FEE1B8] text-[#303843] font-pixel text-xs flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Agregar al Carrito
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
