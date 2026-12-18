import { useState, useEffect, useCallback } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import {
  ArrowLeft,
  ShieldAlert,
  BarChart3,
  RefreshCw,
  AlertCircle,
  Lock
} from 'lucide-react';
import { db, ensureAnonymousAuth } from '../firebase.js';

function normalizeVotesDocuments(docs) {
  const grouped = new Map();

  const addVote = (decisionTitle, optionLabel, amount = 1) => {
    const cleanDecision = String(decisionTitle || 'Decisión sin título').trim();
    const cleanOption = String(optionLabel || 'Opción').trim();
    const numericAmount = Number(amount);
    const safeCount = Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 1;

    if (!grouped.has(cleanDecision)) {
      grouped.set(cleanDecision, new Map());
    }
    const optionMap = grouped.get(cleanDecision);
    optionMap.set(cleanOption, (optionMap.get(cleanOption) || 0) + safeCount);
  };

  for (const docSnap of docs) {
    const data = docSnap.data() || {};
    const decisionTitle =
      data.decision ||
      data.decisionTitle ||
      data.question ||
      data.title ||
      data.node ||
      data.chapter ||
      data.event ||
      docSnap.id;

    // Case 1: Aggregated options object or counts map
    const mapSource =
      (data.options && typeof data.options === 'object' && !Array.isArray(data.options) && data.options) ||
      (data.counts && typeof data.counts === 'object' && !Array.isArray(data.counts) && data.counts) ||
      null;

    if (mapSource) {
      for (const [optKey, val] of Object.entries(mapSource)) {
        if (typeof val === 'number') {
          addVote(decisionTitle, optKey, val);
        } else if (val && typeof val === 'object') {
          addVote(decisionTitle, val.label || optKey, val.count ?? val.votes ?? 1);
        }
      }
      continue;
    }

    // Case 2: Array of option objects
    if (Array.isArray(data.options)) {
      for (const opt of data.options) {
        if (opt && typeof opt === 'object') {
          addVote(
            decisionTitle,
            opt.label || opt.name || opt.option || 'Opción',
            opt.count ?? opt.votes ?? 1
          );
        }
      }
      continue;
    }

    // Case 3: Single vote or choice record
    const optionLabel =
      data.option ||
      data.optionLabel ||
      data.choice ||
      data.selected ||
      data.answer ||
      data.route ||
      data.ending;

    if (optionLabel !== undefined) {
      addVote(decisionTitle, optionLabel, data.count ?? data.votes ?? 1);
      continue;
    }

    // Case 4: Document fields are directly option names -> numeric vote counts
    const numericEntries = Object.entries(data).filter(
      ([key, val]) =>
        typeof val === 'number' &&
        !['createdAt', 'updatedAt', 'timestamp', 'day'].includes(key)
    );

    if (numericEntries.length > 0) {
      for (const [optKey, val] of numericEntries) {
        addVote(decisionTitle, optKey, val);
      }
    }
  }

  let totalVotesAll = 0;
  const decisions = [];

  for (const [title, optionMap] of grouped.entries()) {
    let decisionTotal = 0;
    for (const count of optionMap.values()) {
      decisionTotal += count;
    }
    totalVotesAll += decisionTotal;

    const options = Array.from(optionMap.entries())
      .map(([label, count]) => ({
        label,
        count,
        percentage: decisionTotal > 0 ? Number(((count / decisionTotal) * 100).toFixed(1)) : 0
      }))
      .sort((a, b) => b.count - a.count);

    decisions.push({
      title,
      totalVotes: decisionTotal,
      options
    });
  }

  decisions.sort((a, b) => b.totalVotes - a.totalVotes);

  return { decisions, totalVotesAll };
}

export default function GlobalStatsView({ onBack }) {
  const [spoilerAccepted, setSpoilerAccepted] = useState(false);
  const [decisions, setDecisions] = useState([]);
  const [totalVotesAll, setTotalVotesAll] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadVotes = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      await ensureAnonymousAuth();
      const snapshot = await getDocs(collection(db, 'votes'));
      const normalized = normalizeVotesDocuments(snapshot.docs);
      setDecisions(normalized.decisions);
      setTotalVotesAll(normalized.totalVotesAll);
    } catch (error) {
      console.error('Error loading global stats from Firebase:', error);
      setErrorMsg(
        'No se pudieron cargar las estadísticas desde Firebase. Verifica tu conexión o los permisos de lectura en Firestore.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (spoilerAccepted) {
      loadVotes();
    }
  }, [spoilerAccepted, loadVotes]);

  return (
    <section className="py-12 sm:py-16 min-h-[75vh] bg-[#FEE1B8] text-[#303843]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-[3px] border-[#303843]">
          <div>
            <span className="font-pixel text-xs uppercase tracking-widest text-[#E07A5F]">
              // TELEMETRÍA COMUNITARIA
            </span>
            <h1 className="font-pixel text-2xl sm:text-3xl mt-1 text-[#303843] flex items-center gap-3">
              <BarChart3 className="w-7 h-7 text-[#3D5A80]" />
              <span>Estadísticas Globales</span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {spoilerAccepted && (
              <button
                type="button"
                onClick={loadVotes}
                disabled={isLoading}
                className="pixel-btn bg-[#FFF3DF] text-[#303843] px-4 py-2.5 font-pixel text-xs inline-flex items-center gap-2 disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                Actualizar
              </button>
            )}

            <button
              type="button"
              onClick={onBack}
              className="pixel-btn bg-[#3D5A80] text-[#FFF3DF] px-4 py-2.5 font-pixel text-xs sm:text-sm inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver al inicio
            </button>
          </div>
        </div>

        {/* Spoiler Gate Overlay / Blocker */}
        {!spoilerAccepted ? (
          <div className="relative py-8">
            {/* Decorative locked background placeholder */}
            <div
              aria-hidden="true"
              className="grid sm:grid-cols-2 gap-6 opacity-25 blur-sm select-none pointer-events-none"
            >
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="pixel-card p-6 h-44 bg-[#F4F1DE]" />
              ))}
            </div>

            <div className="absolute inset-0 flex items-center justify-center p-2">
              <div className="pixel-card-alt max-w-lg w-full p-6 sm:p-8 bg-[#FFF3DF] space-y-5 shadow-pixel-lg">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-[#E07A5F] text-[#FFF3DF] border-[3px] border-[#303843]">
                    <ShieldAlert className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="font-pixel text-[11px] text-[#E07A5F] uppercase">
                      Contenido bloqueado
                    </span>
                    <h2 className="font-pixel text-lg sm:text-xl text-[#303843]">
                      Advertencia de Spoiler
                    </h2>
                  </div>
                </div>

                <p className="font-retro text-xl leading-relaxed text-[#303843]/90">
                  Esta vista revela las decisiones narrativas, rutas y posibles
                  finales registrados por los jugadores de <strong>Pulse</strong>.
                  Si aún no completas tu partida, podrías ver spoilers
                  importantes de la historia.
                </p>

                <div className="flex items-center gap-2 text-base font-retro bg-[#F4F1DE] border-2 border-[#303843] px-3 py-2">
                  <Lock className="w-4 h-4 text-[#3D5A80] shrink-0" />
                  <span>Los datos permanecerán ocultos hasta que confirmes.</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSpoilerAccepted(true)}
                    className="pixel-btn flex-1 py-3 px-5 bg-[#E07A5F] text-[#FFF3DF] font-pixel text-sm"
                  >
                    Acceder
                  </button>
                  <button
                    type="button"
                    onClick={onBack}
                    className="pixel-btn flex-1 py-3 px-5 bg-[#303843] text-[#FEE1B8] font-pixel text-sm"
                  >
                    Volver
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary Bar */}
            <div className="pixel-card p-5 bg-[#F4F1DE] flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-pixel text-xs text-[#3D5A80]">
                  COLECCIÓN FIRESTORE: VOTES
                </p>
                <p className="font-retro text-xl mt-1">
                  Decisiones registradas: <strong>{decisions.length}</strong> - Votos
                  totales: <strong>{totalVotesAll.toLocaleString('es-CL')}</strong>
                </p>
              </div>
              <span className="font-pixel text-xs bg-[#303843] text-[#FEE1B8] px-3 py-1.5">
                DATOS EN VIVO
              </span>
            </div>

            {isLoading && (
              <div className="pixel-card-alt p-10 text-center space-y-3">
                <RefreshCw className="w-8 h-8 mx-auto text-[#E07A5F] animate-spin" />
                <p className="font-pixel text-sm text-[#303843]">
                  Conectando con Firebase y cargando decisiones...
                </p>
              </div>
            )}

            {!isLoading && errorMsg && (
              <div className="pixel-card p-6 bg-[#FFF3DF] border-[#E07A5F] space-y-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-6 h-6 text-[#E07A5F] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-pixel text-sm text-[#303843]">
                      Error al consultar estadísticas
                    </h3>
                    <p className="font-retro text-lg text-[#303843]/90 mt-1">
                      {errorMsg}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={loadVotes}
                    className="pixel-btn bg-[#E07A5F] text-[#FFF3DF] px-4 py-2 font-pixel text-xs"
                  >
                    Reintentar
                  </button>
                  <button
                    type="button"
                    onClick={onBack}
                    className="pixel-btn bg-[#303843] text-[#FEE1B8] px-4 py-2 font-pixel text-xs"
                  >
                    Volver
                  </button>
                </div>
              </div>
            )}

            {!isLoading && !errorMsg && decisions.length === 0 && (
              <div className="pixel-card p-8 text-center space-y-2">
                <p className="font-pixel text-base text-[#303843]">
                  Aún no hay votos registrados
                </p>
                <p className="font-retro text-lg text-[#303843]/80">
                  La colección "votes" en Firestore está vacía por el momento.
                </p>
              </div>
            )}

            {!isLoading && !errorMsg && decisions.length > 0 && (
              <div className="grid md:grid-cols-2 gap-6">
                {decisions.map((decision) => (
                  <article
                    key={decision.title}
                    className="pixel-card-alt p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3 border-b-2 border-[#303843]/15 pb-3">
                      <h2 className="font-pixel text-sm sm:text-base text-[#303843]">
                        {decision.title}
                      </h2>
                      <span className="font-pixel text-[11px] bg-[#FEE1B8] border-2 border-[#303843] px-2 py-0.5 shrink-0">
                        {decision.totalVotes} votos
                      </span>
                    </div>

                    <div className="space-y-3">
                      {decision.options.map((opt, idx) => (
                        <div key={opt.label} className="space-y-1">
                          <div className="flex items-center justify-between gap-2 font-retro text-lg leading-tight">
                            <span className="font-semibold">{opt.label}</span>
                            <span className="font-pixel text-xs text-[#303843] shrink-0">
                              {opt.percentage}% ({opt.count})
                            </span>
                          </div>
                          <div className="w-full h-4 bg-[#FEE1B8] border-2 border-[#303843] overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                idx === 0 ? 'bg-[#E07A5F]' : 'bg-[#3D5A80]'
                              }`}
                              style={{ width: `${Math.min(100, opt.percentage)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
