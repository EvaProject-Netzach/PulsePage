import { Play, ShieldCheck, KeyRound } from 'lucide-react';

export default function HeroSection({ onOpenGameplayPreview }) {
  return (
    <section
      id="hero"
      className="py-12 sm:py-16 lg:py-20 border-b-[3px] border-[#303843]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <h1 className="font-pixel text-3xl sm:text-4xl lg:text-[2.65rem] leading-tight text-[#303843]">
            7 días para pagar la renta.{' '}
            <span className="text-[#E07A5F] underline decoration-[3px] underline-offset-4">
              Muchos caminos
            </span>{' '}
            y un solo final... o decenas.
          </h1>

          <p className="font-retro text-xl sm:text-2xl leading-relaxed text-[#303843]/90">
            Eres un adulto mitómano y hikikomori. Una llamada lo cambia todo: tu
            padre sufrió un accidente y ya no podrán mantenerte. Tienes{' '}
            <strong>7 días</strong> para conseguir el dinero o terminar en la
            calle. Sal a hablar con NPCs, improvisa salidas estúpidas y descubre
            hasta dónde te llevan tus decisiones pasadas.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#ediciones"
              className="pixel-btn bg-[#E07A5F] text-[#FFF3DF] px-6 py-3.5 font-pixel text-sm sm:text-base inline-flex items-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              Obtener Pulse
            </a>

            <button
              type="button"
              onClick={onOpenGameplayPreview}
              className="pixel-btn bg-[#3D5A80] text-[#FFF3DF] px-5 py-3.5 font-pixel text-sm sm:text-base inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              Ver Tráiler / Gameplay
            </button>
          </div>

          <div className="pt-3 flex flex-wrap gap-x-6 gap-y-2 text-base font-retro text-[#303843]/85">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#3D5A80]" />
              Entrega instantánea sin intermediarios
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#3D5A80]" />
              Pixel Art 2D artesanal
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="pixel-card-alt overflow-hidden">
            {/* Retro OS Window Top Bar */}
            <div className="bg-[#303843] text-[#FEE1B8] px-4 py-2.5 flex items-center justify-between border-b-[3px] border-[#303843]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-[#E07A5F] border border-[#FEE1B8]/40 inline-block" />
                <span className="w-3 h-3 bg-[#FEE1B8] border border-[#FEE1B8]/40 inline-block" />
                <span className="w-3 h-3 bg-[#3D5A80] border border-[#FEE1B8]/40 inline-block" />
              </div>
            </div>

            <div className="relative bg-[#303843]">
              <img
                src="/assets/ScreenshotMenuPrincipal.png"
                alt="Pantalla principal del videojuego indie Pulse"
                className="w-full h-auto block pixelated"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
