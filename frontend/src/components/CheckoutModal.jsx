import { useState } from 'react';
import {
  X,
  Lock,
  CreditCard,
  CheckCircle2,
  Copy,
  Check,
  Download,
  KeyRound
} from 'lucide-react';

const PAYMENT_METHODS = [
  { id: 'webpay', label: 'Webpay Plus (Débito / Crédito CL)' },
  { id: 'card', label: 'Tarjeta Internacional (Visa / Mastercard)' },
  { id: 'paypal', label: 'PayPal Express' }
];

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  currency,
  playerSegment,
  onOrderSuccess
}) {
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('webpay');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [orderResult, setOrderResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState(false);

  if (!isOpen) return null;

  const totalAmount = cartItems.reduce((sum, item) => {
    const unit = currency === 'USD' ? item.priceUsd : item.priceClp;
    return sum + unit * item.quantity;
  }, 0);

  const formattedTotal =
    currency === 'USD'
      ? `$${totalAmount.toFixed(2)} USD`
      : `$${totalAmount.toLocaleString('es-CL')} CLP`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerEmail: email,
          paymentMethod,
          currency,
          playerSegment: playerSegment || 'Explorador Narrativo',
          items: cartItems.map((item) => ({
            productId: item.id,
            quantity: item.quantity
          }))
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo procesar la orden.');
      }

      setOrderResult(data);
      onOrderSuccess();
    } catch (err) {
      setErrorMsg(
        err.message ||
          'Error de conexión con el servidor de pagos. Verifica que el backend esté activo en el puerto 3001.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyKey = async () => {
    if (!orderResult?.fulfillment?.steamKey) return;
    try {
      await navigator.clipboard.writeText(orderResult.fulfillment.steamKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSimulatedDownload = () => {
    setDownloadNotice(true);
    setTimeout(() => setDownloadNotice(false), 4000);
  };

  const handleCloseModal = () => {
    setOrderResult(null);
    setErrorMsg('');
    setDownloadNotice(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#303843]/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout digital de Pulse"
    >
      <div className="pixel-card-alt max-w-lg w-full overflow-hidden">
        {/* Top bar */}
        <div className="bg-[#303843] text-[#FEE1B8] px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#E07A5F]" />
            <span className="font-pixel text-xs sm:text-sm">
              {orderResult
                ? 'ENTREGA DIGITAL INSTANTÁNEA'
                : 'CHECKOUT SEGURO · HTTPS'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCloseModal}
            className="p-1 hover:text-[#E07A5F]"
            aria-label="Cerrar checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderResult ? (
          <div className="p-6 space-y-5 bg-[#FFF3DF]">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
              <div>
                <h3 className="font-pixel text-lg text-[#303843]">
                  ¡Gracias por apoyar a Pulse!
                </h3>
                <p className="font-retro text-lg text-[#303843]/85">
                  Orden <strong>{orderResult.orderId}</strong> confirmada para{' '}
                  <strong>{orderResult.customerEmail}</strong>.
                </p>
              </div>
            </div>

            <div className="pixel-card p-4 space-y-3 bg-[#F4F1DE]">
              <div className="flex items-center gap-2 font-pixel text-xs text-[#3D5A80]">
                <KeyRound className="w-4 h-4" />
                <span>TU STEAM KEY OFICIAL</span>
              </div>

              <div className="flex items-center justify-between gap-2 bg-[#303843] text-[#FEE1B8] px-3.5 py-3 border-2 border-[#303843]">
                <code className="font-pixel text-sm sm:text-base tracking-wider">
                  {orderResult.fulfillment.steamKey}
                </code>
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="bg-[#E07A5F] text-[#FFF3DF] px-2.5 py-1 text-xs font-pixel flex items-center gap-1 shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copiada
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleSimulatedDownload}
                className="pixel-btn w-full py-2.5 px-4 bg-[#3D5A80] text-[#FFF3DF] font-pixel text-xs flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Descargar Instalador DRM-Free (.ZIP)
              </button>

              {downloadNotice && (
                <p className="font-retro text-base text-emerald-700 bg-emerald-100 border-2 border-emerald-700 px-3 py-1.5">
                  Descarga iniciada: {orderResult.fulfillment.drmFreeFilename}
                </p>
              )}
            </div>

            <div className="text-sm font-retro text-[#303843]/75 space-y-1 border-t-2 border-[#303843]/15 pt-3">
              <p>
                Token de pago:{' '}
                <code>{orderResult.paymentSecurity?.tokenMasked}</code>
              </p>
              <p>Protocolo: {orderResult.paymentSecurity?.protocol}</p>
            </div>

            <button
              type="button"
              onClick={handleCloseModal}
              className="pixel-btn w-full py-3 bg-[#303843] text-[#FEE1B8] font-pixel text-sm"
            >
              Volver a la tienda
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5 bg-[#FFF3DF]">
            <div className="bg-[#F4F1DE] border-[3px] border-[#303843] p-3.5 flex items-center justify-between">
              <span className="font-retro text-lg">
                Total a pagar ({cartItems.length}{' '}
                {cartItems.length === 1 ? 'edición' : 'ediciones'})
              </span>
              <span className="font-pixel text-lg text-[#E07A5F]">
                {formattedTotal}
              </span>
            </div>

            <div>
              <label
                htmlFor="checkout-email"
                className="block font-pixel text-xs mb-2 text-[#303843]"
              >
                Correo para entrega de Steam Key y recibo
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jugador@pulsegame.cl"
                className="w-full px-3.5 py-2.5 bg-[#FFF3DF] border-[3px] border-[#303843] font-retro text-lg focus:outline-none focus:ring-2 focus:ring-[#E07A5F]"
              />
            </div>

            <div>
              <span className="block font-pixel text-xs mb-2 text-[#303843]">
                Método de pago
              </span>
              <div className="space-y-2">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.id}
                    className={`flex items-center gap-3 p-3 border-[3px] border-[#303843] cursor-pointer transition-colors ${
                      paymentMethod === method.id
                        ? 'bg-[#FEE1B8]'
                        : 'bg-[#F4F1DE] hover:bg-[#FEE1B8]/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      checked={paymentMethod === method.id}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="accent-[#E07A5F] w-4 h-4"
                    />
                    <CreditCard className="w-4 h-4 text-[#3D5A80]" />
                    <span className="font-retro text-lg">{method.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm font-retro text-[#303843]/80 bg-[#F4F1DE] px-3 py-2 border-2 border-[#303843]/30">
              <Lock className="w-4 h-4 text-[#3D5A80] shrink-0" />
              <span>
                Validación HTTPS activa y tokenización cifrada simulada. No
                almacenamos datos de tarjeta.
              </span>
            </div>

            {errorMsg && (
              <div className="bg-[#E07A5F]/20 border-[3px] border-[#E07A5F] px-3.5 py-2.5 font-retro text-base text-[#303843]">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="pixel-btn w-full py-3.5 px-4 bg-[#E07A5F] text-[#FFF3DF] font-pixel text-sm disabled:opacity-60"
            >
              {isSubmitting
                ? 'Procesando pago cifrado...'
                : `Confirmar y Recibir Key (${formattedTotal})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
