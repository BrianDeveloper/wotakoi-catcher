import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useClawMachine } from '../../context/ClawMachineContext'
import { useHistoryRatings } from '../../hooks/useHistoryRatings'
import { SHADOWS, STATE_COLORS, SURFACES } from '../../constants/theme'
import { categoryEmoji } from '../../lib/format'
import type { AnimeEntry } from '../../types'
import { CoverImage } from '../ui/CoverImage'
import { RatingPodium } from './RatingPodium'
import { HistoryCard } from './HistoryCard'
import { RatingForm } from './RatingForm'

export function HistoryDrawer() {
  const {
    history,
    watching,
    historyOpen,
    closeHistory,
    refreshHistory,
    handleSetTitleStatus,
  } = useClawMachine()
  const {
    rankings,
    loading: rankingsLoading,
    error: rankingsError,
    refresh: refreshRankings,
  } = useHistoryRatings(historyOpen)
  const [ratingTarget, setRatingTarget] = useState<AnimeEntry | null>(null)
  const [markingId, setMarkingId] = useState<string | null>(null)
  const [watchingError, setWatchingError] = useState<string | null>(null)

  const handleClose = () => {
    setRatingTarget(null)
    setWatchingError(null)
    closeHistory()
  }

  const handleSaved = async () => {
    await Promise.all([refreshHistory(), refreshRankings()])
  }

  const markWatchedAndRate = async (item: AnimeEntry) => {
    const adminKey = sessionStorage.getItem('wotakoi-admin-key')
    if (!adminKey) {
      setWatchingError('Conecta la administración (🔑) para marcar obras como vistas.')
      return
    }
    setMarkingId(item.id)
    setWatchingError(null)
    try {
      await handleSetTitleStatus(adminKey, item.id, 'WATCHED')
      await refreshRankings()
      setRatingTarget({ ...item, status: 'WATCHED' })
    } catch (err) {
      setWatchingError(err instanceof Error ? err.message : 'No se pudo marcar como vista.')
    } finally {
      setMarkingId(null)
    }
  }

  return (
    <AnimatePresence>
      {historyOpen && (
        <>
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            style={{ position: 'fixed', inset: 0, zIndex: 200 }}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.28, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: 'min(372px, 94vw)',
              zIndex: 210,
              background: 'linear-gradient(180deg, var(--c-machine-dark) 0%, #160a26 100%)',
              borderLeft: '3px solid var(--c-machine-light)',
              boxShadow: SHADOWS.drawer,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <header style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              borderBottom: '2px solid var(--c-machine-light)',
              background: 'rgba(0,0,0,0.18)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1)',
            }}>
              <div>
                <div style={{
                  fontSize: 15,
                  fontWeight: 900,
                  color: 'var(--c-text-main)',
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                }}>
                  🕘 Historial
                </div>
                <div style={{ marginTop: 2, fontSize: 9.5, fontWeight: 800, color: 'var(--c-text-light)', letterSpacing: 0.6 }}>
                  Sala de cine · {history.length} {history.length === 1 ? 'obra vista' : 'obras vistas'}
                </div>
              </div>
              <button
                onClick={handleClose}
                aria-label="Cerrar historial"
                style={{
                  background: 'rgba(0,0,0,0.2)',
                  border: '1px solid rgba(255,255,255,0.18)',
                  borderRadius: 8,
                  color: 'var(--c-text-light)',
                  width: 30,
                  height: 30,
                  fontSize: 16,
                  cursor: 'pointer',
                  fontWeight: 900,
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            </header>

            <RatingPodium
              rankings={rankings}
              loading={rankingsLoading}
              error={rankingsError}
            />

            <div className="library-scroll" style={{
              flex: 1,
              overflowY: 'auto',
              padding: '12px 14px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
            }}>
              {watching.length > 0 && (
                <section style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                  marginBottom: 6,
                  padding: '9px 10px',
                  borderRadius: 11,
                  background: 'rgba(56,189,248,0.08)',
                  border: '1px solid rgba(56,189,248,0.35)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{
                      fontSize: 10,
                      fontWeight: 900,
                      letterSpacing: 1,
                      textTransform: 'uppercase',
                      color: '#38bdf8',
                    }}>
                      📺 Viendo ahora ({watching.length})
                    </span>
                  </div>
                  {watchingError && (
                    <span role="alert" style={{ fontSize: 11, fontWeight: 700, color: STATE_COLORS.error }}>
                      {watchingError}
                    </span>
                  )}
                  {watching.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        background: SURFACES.cardBg,
                        border: `1px solid ${SURFACES.cardBorder}`,
                        borderRadius: 9,
                        padding: 6,
                      }}
                    >
                      <CoverImage
                        src={item.image}
                        alt={item.title}
                        style={{ width: 34, height: 48, borderRadius: 5, objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{
                          fontSize: 12,
                          fontWeight: 800,
                          color: 'var(--c-text-main)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {categoryEmoji(item.category)} {item.title}
                        </div>
                        <div style={{ marginTop: 4 }}>
                          <button
                            onClick={() => void markWatchedAndRate(item)}
                            disabled={markingId !== null}
                            style={{
                              fontSize: 10.5,
                              fontWeight: 800,
                              padding: '3px 9px',
                              borderRadius: 999,
                              border: '1px solid rgba(74,222,128,0.5)',
                              background: 'rgba(74,222,128,0.14)',
                              color: STATE_COLORS.success,
                              cursor: markingId !== null ? 'wait' : 'pointer',
                            }}
                          >
                            {markingId === item.id ? 'Guardando…' : '✓ Vista y calificar'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </section>
              )}

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 2px 2px',
              }}>
                <span style={{
                  fontSize: 10,
                  fontWeight: 900,
                  letterSpacing: 1,
                  textTransform: 'uppercase',
                  color: 'var(--c-text-light)',
                }}>
                  Vistos recientemente
                </span>
                <span style={{ fontSize: 9.5, fontWeight: 800, color: 'var(--c-text-light)', opacity: 0.7 }}>
                  Toca ⭐ para calificar
                </span>
              </div>

              {history.length === 0 ? (
                <div style={{
                  marginTop: 12,
                  padding: '18px 14px',
                  borderRadius: 12,
                  border: '1px dashed rgba(255,255,255,0.18)',
                  background: 'rgba(0,0,0,0.16)',
                  textAlign: 'center',
                }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: 'var(--c-text-light)', opacity: 0.85 }}>
                    Aún no hay títulos en el historial.
                  </p>
                  <p style={{ margin: '5px 0 0', fontSize: 10.5, color: 'var(--c-text-light)', opacity: 0.65 }}>
                    Cuando saques una obra de la máquina aparecerá aquí.
                  </p>
                </div>
              ) : (
                history.map((item) => (
                  <HistoryCard
                    key={item.id}
                    item={item}
                    onRate={() => setRatingTarget(item)}
                  />
                ))
              )}
            </div>
          </motion.aside>

          <AnimatePresence>
            {ratingTarget && (
              <RatingForm
                key={ratingTarget.id}
                media={ratingTarget}
                onClose={() => setRatingTarget(null)}
                onSaved={() => void handleSaved()}
              />
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  )
}
