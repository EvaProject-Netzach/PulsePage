import { useEffect } from 'react';
import { Maximize2, X, ChevronLeft, ChevronRight } from 'lucide-react';

export const GALLERY_ITEMS = [
  {
    id: 'gp1',
    src: '/assets/ScreenshotHabitacion.png',
    title: 'Tu departamento - El punto de partida',
    caption:
      'El encierro del hikikomori termina cuando suena el teléfono: tienes 7 días para conseguir la renta o asumir la derrota.'
  },
  {
    id: 'gp2',
    src: '/assets/ScreenshotPasilloyDialogo.png',
    title: 'Pasillo y diálogos ramificados',
    caption:
      'Miente, improvisa o di la verdad. Cada conversación con los NPCs desbloquea rutas buenas, trágicas o completamente estúpidas.'
  },
  {
    id: 'gp3',
    src: '/assets/ScreenshotCalleCiudad.png',
    title: 'La ciudad - Mil formas de arruinarse (o triunfar)',
    caption:
      'Desde buscar trabajo formal o hacerte streamer hasta meterte en negocios turbios, trading o mendigar en la calle.'
  },
  {
    id: 'gp4',
    src: '/assets/ScreenshotAseprite1Assets.png',
    title: 'Diseño de sprites y entorno en Aseprite',
    caption:
      'Vista de desarrollo artesanal de los escenarios y objetos interactivos de Pulse.'
  },
  {
    id: 'gp5',
    src: '/assets/ScreenshotAseprite1Assets2.png',
    title: 'Arte conceptual y tilesets Pixel-Art',
    caption:
      'Detalle de paleta cromática y composición visual incluida en el Artbook Digital.'
  }
];

export default function GallerySection({
  selectedIndex,
  onSelectIndex,
  onTrackInterest
}) {
  useEffect(() => {
    if (selectedIndex === null) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onSelectIndex(null);
      if (e.key === 'ArrowRight') {
        onSelectIndex((selectedIndex + 1) % GALLERY_ITEMS.length);
      }
      if (e.key === 'ArrowLeft') {
        onSelectIndex(
          (selectedIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, onSelectIndex]);

  const activeItem =
    selectedIndex !== null ? GALLERY_ITEMS[selectedIndex] : null;

  return (
    <section
      id="galeria"
      className="py-16 border-b-[3px] border-[#303843]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="font-pixel text-xs uppercase tracking-widest text-[#3D5A80]">
              // CAPTURAS IN-GAME
            </span>
            <h2 className="font-pixel text-2xl sm:text-3xl mt-2 text-[#303843]">
              Galería Pixel-Art 2D
            </h2>
          </div>
          <p className="font-retro text-lg text-[#303843]/80">
            Haz clic en cualquier captura para verla en alta resolución.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onTrackInterest('art');
                onSelectIndex(idx);
              }}
              className="pixel-card-alt overflow-hidden text-left group focus:outline-none"
            >
              <div className="relative overflow-hidden border-b-[3px] border-[#303843] bg-[#303843]">
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full aspect-video object-cover pixelated transition-transform duration-200 group-hover:scale-105"
                />
                <span className="absolute bottom-2 right-2 bg-[#303843] text-[#FEE1B8] p-1.5 border-2 border-[#FEE1B8]/50">
                  <Maximize2 className="w-4 h-4" />
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-pixel text-sm text-[#303843] mb-1">
                  {item.title}
                </h3>
                <p className="font-retro text-base text-[#303843]/85">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-[#303843]/90 flex items-center justify-center p-4"
          onClick={() => onSelectIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Visor de galería"
        >
          <div
            className="pixel-card-alt max-w-4xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#303843] text-[#FEE1B8] px-4 py-2.5 flex items-center justify-between">
              <span className="font-pixel text-xs sm:text-sm">
                {activeItem.title}
              </span>
              <button
                type="button"
                onClick={() => onSelectIndex(null)}
                className="p-1 hover:text-[#E07A5F]"
                aria-label="Cerrar visor"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-[#303843]">
              <img
                src={activeItem.src}
                alt={activeItem.title}
                className="w-full max-h-[70vh] object-contain mx-auto pixelated"
              />
            </div>

            <div className="p-4 bg-[#F4F1DE] border-t-[3px] border-[#303843] flex items-center justify-between gap-4">
              <p className="font-retro text-lg text-[#303843]">
                {activeItem.caption}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onSelectIndex(
                      (selectedIndex - 1 + GALLERY_ITEMS.length) %
                        GALLERY_ITEMS.length
                    )
                  }
                  className="pixel-btn bg-[#FFF3DF] p-2"
                  aria-label="Captura anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSelectIndex((selectedIndex + 1) % GALLERY_ITEMS.length)
                  }
                  className="pixel-btn bg-[#FFF3DF] p-2"
                  aria-label="Siguiente captura"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
