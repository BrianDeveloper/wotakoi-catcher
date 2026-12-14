import { useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useClawMachine } from '../../context/ClawMachineContext'
import { MACHINES } from '../../constants/machineThemes'
import { CABINET_SHAKE, SLIDE_TRANSITION, slideExit, slideInitial } from '../../constants/animations'
import { ClawCabinet } from './ClawCabinet'

export function MachineSelector() {
  const { changeMachine, selectMachine, categoryFilter, slideDir, isShaking } = useClawMachine()
  const touchStartX = useRef<number | null>(null)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, width: '100%', maxWidth: 480 }}>
      {/* Selector compacto en móvil (< 640px) */}
      <div
        role="tablist"
        aria-label="Seleccionar máquina"
        className="flex min-[640px]:hidden items-center justify-center gap-2 flex-wrap"
      >
        {MACHINES.map((machine) => {
          const active = machine.key === categoryFilter
          return (
            <button
              key={machine.key}
              role="tab"
              aria-selected={active}
              onClick={() => selectMachine(machine.key)}
              style={{
                padding: '6px 12px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 800,
                cursor: 'pointer',
                background: active ? machine.theme.controlsAccent : 'color-mix(in srgb, var(--c-machine-dark) 65%, transparent)',
                color: active ? '#0f0a18' : 'var(--c-text-main)',
                border: `2px solid ${active ? machine.light : 'var(--c-machine-light)'}`,
                boxShadow: active ? `0 0 12px ${machine.theme.controlsAccent}66` : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              {machine.emoji} {machine.short}
            </button>
          )
        })}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', justifyContent: 'center' }}>
        {/* Left: previous machine (desktop / tablet) */}
        <motion.button
          className="hidden min-[640px]:flex"
          whileHover={{ y: -2 }}
          whileTap={{ y: 2, scale: 0.92 }}
          onClick={() => changeMachine('left')}
          title="Máquina anterior"
          aria-label="Máquina anterior"
          style={{
            width: 46,
            height: 46,
            borderRadius: '50%',
            flexShrink: 0,
            background: 'color-mix(in srgb, var(--c-machine-dark) 55%, transparent)',
            border: '2px solid color-mix(in srgb, var(--c-machine-accent) 65%, transparent)',
            color: 'var(--c-machine-light)',
            fontSize: 20,
            fontWeight: 900,
            cursor: 'pointer',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 14px 1px color-mix(in srgb, var(--c-machine-accent) 35%, transparent), inset 0 1px 0 rgba(255,255,255,0.15)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            padding: 0,
          }}
        >
          ◀
        </motion.button>

        {/* Main Machine (con swipe horizontal en táctil) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={categoryFilter}
            initial={slideInitial(slideDir)}
            animate={{ opacity: 1, x: 0 }}
            exit={slideExit(slideDir)}
            transition={SLIDE_TRANSITION}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
              const delta = endX - touchStartX.current
              touchStartX.current = null
              if (Math.abs(delta) >= 50) {
                changeMachine(delta < 0 ? 'right' : 'left')
              }
            }}
            style={{ width: '100%', maxWidth: 340, display: 'flex', justifyContent: 'center' }}
          >
            <motion.div
              animate={isShaking ? CABINET_SHAKE.animate : {}}
              transition={CABINET_SHAKE.transition}
              style={{
                width: '100%',
                maxWidth: 340,
                position: 'relative',
              }}
            >
              <ClawCabinet />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Right: next machine (desktop / tablet) */}
        <motion.button
          className="hidden min-[640px]:flex"
          whileHover={{ y: -2 }}
          whileTap={{ y: 2, scale: 0.92 }}
          onClick={() => changeMachine('right')}
          title="Máquina siguiente"
          aria-label="Máquina siguiente"
          style={{
            width: 46,
            height: 46,
            borderRadius: '50%',
            flexShrink: 0,
            background: 'color-mix(in srgb, var(--c-machine-dark) 55%, transparent)',
            border: '2px solid color-mix(in srgb, var(--c-machine-accent) 65%, transparent)',
            color: 'var(--c-machine-light)',
            fontSize: 20,
            fontWeight: 900,
            cursor: 'pointer',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 14px 1px color-mix(in srgb, var(--c-machine-accent) 35%, transparent), inset 0 1px 0 rgba(255,255,255,0.15)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
            padding: 0,
          }}
        >
          ▶
        </motion.button>
      </div>
    </div>
  )
}
