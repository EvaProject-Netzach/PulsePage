import { X, Plus, Minus, Trash2, Sparkles, ArrowRight } from 'lucide-react';
import { formatPrice } from '../utils/currency.js';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  currency,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  recommendation,
  isRecLoading,
  onAddRecommended
}) {
  if (!isOpen) return null;

  const totalAmount = cartItems.reduce((sum, item) => {
    const unit = currency === 'USD' ? item.priceUsd : item.priceClp;
    return sum + unit * item.quantity;
  }, 0);

  const formattedTotal =
    currency === 'USD'
      ? `$${totalAmount.toFixed(2)} USD`
      : `$${totalAmount.toLocaleString('es-CL')} CLP`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#303843]/70"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras"
    >
      <aside
        className="w-full max-w-md bg-[#FEE1B8] border-l-[3px] border-[#303843] h-full flex flex-col justify-between shadow-pixel-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#303843] text-[#FEE1B8] px-5 py-4 flex items-center justify-between border-b-[3px] border-[#303843]">
          <div>
            <h2 className="font-pixel text-base">Tu Carrito</h2>
            <p className="font-retro text-sm text-[#FEE1B8]/80">
              Entrega digital instantánea (Steam + DRM-Free)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:text-[#E07A5F]"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {cartItems.length === 0 ? (
            <div className="pixel-card p-6 text-center space-y-3">
              <p className="font-pixel text-sm text-[#303843]">
                Tu carrito está vacío
              </p>
              <p className="font-retro text-lg text-[#303843]/80">
                Selecciona una edición de Pulse para comenzar tu ciclo de 7 días.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="pixel-card-alt p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <h3 className="font-pixel text-sm text-[#303843]">
                      {item.name}
                    </h3>
                    <p className="font-retro text-base text-[#3D5A80]">
                      {formatPrice(item.priceClp, item.priceUsd, currency)} c/u
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(item.id, item.quantity - 1)
                        }
                        className="w-7 h-7 bg-[#FEE1B8] border-2 border-[#303843] flex items-center justify-center hover:bg-[#E07A5F] hover:text-[#FFF3DF]"
                        aria-label="Disminuir cantidad"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-pixel text-xs w-6 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(item.id, item.quantity + 1)
                        }
                        className="w-7 h-7 bg-[#FEE1B8] border-2 border-[#303843] flex items-center justify-center hover:bg-[#3D5A80] hover:text-[#FFF3DF]"
                        aria-label="Aumentar cantidad"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    className="p-1.5 text-[#303843]/70 hover:text-[#E07A5F]"
                    aria-label={`Eliminar ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Discreet Recommendation & Segmentation Widget */}
          <div className="pixel-card p-4 bg-[#F4F1DE]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-pixel text-[11px] text-[#3D5A80] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E07A5F]" />
                Recomendado para tu estilo de juego
              </span>
              {recommendation?.segment && (
                <span className="font-pixel text-[10px] bg-[#303843] text-[#FEE1B8] px-2 py-0.5">
                  {recommendation.segment}
                </span>
              )}
            </div>

            {isRecLoading ? (
              <p className="font-retro text-base text-[#303843]/70">
                Analizando perfil de jugador...
              </p>
            ) : recommendation?.recommendedProduct ? (
              <div className="space-y-2.5">
                <p className="font-retro text-base text-[#303843]/90 leading-snug">
                  {recommendation.reason}
                </p>
                <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-[#303843]/15">
                  <div>
                    <p className="font-pixel text-xs text-[#303843]">
                      {recommendation.recommendedProduct.name}
                    </p>
                    <p className="font-retro text-sm text-[#E07A5F]">
                      {formatPrice(
                        recommendation.recommendedProduct.priceClp,
                        recommendation.recommendedProduct.priceUsd,
                        currency
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onAddRecommended(recommendation.recommendedProduct.id)
                    }
                    className="pixel-btn bg-[#3D5A80] text-[#FFF3DF] px-3 py-1.5 font-pixel text-[11px]"
                  >
                    + Agregar
                  </button>
                </div>
              </div>
            ) : (
              <p className="font-retro text-base text-[#303843]/75">
                Explora las mecánicas o ediciones para recibir una sugerencia
                personalizada.
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-[#FFF3DF] border-t-[3px] border-[#303843] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-sm">Total</span>
            <span className="font-pixel text-xl text-[#303843]">
              {formattedTotal}
            </span>
          </div>

          <button
            type="button"
            disabled={cartItems.length === 0}
            onClick={onCheckout}
            className="pixel-btn w-full py-3.5 px-4 bg-[#E07A5F] text-[#FFF3DF] font-pixel text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>Finalizar Compra</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </div>
  );
}
