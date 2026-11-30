import { CalendarClock, MessageSquareWarning, GitBranch, Grid2X2 } from 'lucide-react';

const FEATURES = [
  {
    id: 'cycle',
    interestKey: 'narrative',
    title: '7 Días para la Renta',
    tag: 'CONTRARRELOJ',
    icon: CalendarClock,
    accent: 'bg-[#3D5A80] text-[#FFF3DF]',
    description:
      'Tu padre se accidentó y se acabó la mesada. Puedes salir a buscar soluciones desesperadas o no hacer nada y aceptar el desalojo.'
  },
  {
    id: 'decisions',
    interestKey: 'anxiety',
    title: 'Memoria de Decisiones',
    tag: 'NARRATIVA PURA',
    icon: MessageSquareWarning,
    accent: 'bg-[#E07A5F] text-[#FFF3DF]',
    description:
      'Cada capítulo depende de las mentiras, alianzas y decisiones pasadas que tomaste en esa iteración. La historia recuerda cada paso.'
  },
  {
    id: 'branches',
    interestKey: 'ost',
    title: 'Ramas Estúpidas',
    tag: 'HUMOR NEGRO',
    icon: GitBranch,
    accent: 'bg-[#303843] text-[#FEE1B8]',
    description:
      'Hazte streamer, cryptobro, mendiga, busca empleo, ayuda al vecino, di la verdad o cocina con un profesor de química. Perder también cuenta.'
  },
  {
    id: 'pixelart',
    interestKey: 'art',
    title: 'Rejugabilidad "What IF?"',
    tag: 'PIXEL-ART 2D',
    icon: Grid2X2,
    accent: 'bg-[#3D5A80] text-[#FFF3DF]',
    description:
      'Escenarios Pixel-Art hechos a mano y decenas de desenlaces posibles: desde finales brillantes hasta desastres absolutos.'
  }
];

export default function FeaturesSection({ onTrackInterest, activeInterests }) {
  return (
    <section
      id="mecanicas"
      className="py-16 border-b-[3px] border-[#303843] bg-[#FFF3DF]/60"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <span className="font-pixel text-xs uppercase tracking-widest text-[#E07A5F]">
            // PILARES NARRATIVOS
          </span>
          <h2 className="font-pixel text-2xl sm:text-3xl mt-2 text-[#303843]">
            ¿Qué harías si te quedaran 7 días?
          </h2>
          <p className="font-retro text-xl mt-2 text-[#303843]/85">
            Cada partida es un "What IF?" cargado de humor negro y retrospectiva.
            Haz clic en los pilares que más te atraigan para marcar o desmarcar
            tu perfil de jugador.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            const isSelected = activeInterests.includes(feature.interestKey);

            return (
              <button
                key={feature.id}
                type="button"
                onClick={() => onTrackInterest(feature.interestKey)}
                aria-pressed={isSelected}
                className={`p-5 text-left flex flex-col justify-between border-[3px] border-[#303843] shadow-pixel transition-all hover:-translate-y-1 ${
                  isSelected
                    ? 'bg-[#303843] text-[#FEE1B8]'
                    : 'bg-[#F4F1DE] text-[#303843]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`p-2.5 border-[3px] ${
                        isSelected
                          ? 'bg-[#E07A5F] text-[#FFF3DF] border-[#FEE1B8]'
                          : `${feature.accent} border-[#303843]`
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <span
                      className={`font-pixel text-[10px] px-2 py-1 border-2 ${
                        isSelected
                          ? 'bg-[#E07A5F] text-[#FFF3DF] border-[#FEE1B8]'
                          : 'bg-[#FEE1B8] text-[#303843] border-[#303843]'
                      }`}
                    >
                      {feature.tag}
                    </span>
                  </div>

                  <h3
                    className={`font-pixel text-base mb-2 ${
                      isSelected ? 'text-[#FEE1B8]' : 'text-[#303843]'
                    }`}
                  >
                    {feature.title}
                  </h3>
                  <p
                    className={`font-retro text-lg leading-snug ${
                      isSelected ? 'text-[#FEE1B8]/90' : 'text-[#303843]/90'
                    }`}
                  >
                    {feature.description}
                  </p>
                </div>

                <div
                  className={`mt-4 pt-3 border-t-2 flex items-center justify-between text-xs font-pixel ${
                    isSelected
                      ? 'border-[#FEE1B8]/25 text-[#E07A5F]'
                      : 'border-[#303843]/20 text-[#3D5A80]'
                  }`}
                >
                  <span>
                    {isSelected ? '★ EN TU PERFIL (CLIC PARA QUITAR)' : '+ EXPLORAR'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
