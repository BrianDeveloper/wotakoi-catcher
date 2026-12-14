import { motion } from 'framer-motion'
import type { TargetAndTransition } from 'framer-motion'
import { useClawMachine } from '../../context/ClawMachineContext'
import { METAL } from '../../constants/theme'
import { CapsuleBall } from '../ui/CapsuleBall'

// Apertura y cierre de las tenazas articuladas alrededor de cápsulas de 40px
const OPEN = { left: 24, right: -24, backScaleY: 0.76 } as const
const CLOSED = { left: -2, right: 2, backScaleY: 1 } as const

// Transiciones de las tenazas (sincronizadas con useClawPayout)
const PRONG_IN = { duration: 0.28, ease: 'easeInOut' } as const
const PRONG_OUT = { duration: 0.38, ease: 'easeOut' } as const

const CHROME = {
  body: 'url(#wm-chrome)',
  dark: 'url(#wm-chrome-dark)',
  prong: 'url(#wm-prong)',
  screw: 'url(#wm-screw)',
  pulley: 'url(#wm-pulley)',
}

interface ClawArmProps {
  side: 'left' | 'right'
  pose: TargetAndTransition
}

function ClawArm({ side, pose }: ClawArmProps) {
  const pivotX = side === 'left' ? 27 : 45
  return (
    <motion.g
      data-claw={side}
      animate={pose}
      style={{ transformBox: 'view-box', transformOrigin: `${pivotX}px 3.5px` }}
    >
      <g transform={side === 'right' ? 'translate(72, 0) scale(-1, 1)' : undefined}>
        <path
          d="M 25 2 L 12 16 L 12 27 L 19 37 L 23.5 39 L 25 36.5 L 18 26 L 18 18 L 29 5 Z"
          fill={CHROME.prong}
          stroke={METAL.chrome.outline}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M 26 4 L 14.5 16.5 L 14.5 25.5"
          stroke={METAL.chrome.high}
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />
        <path
          d="M 18.5 33.5 L 22.8 39.2 L 25.2 36.6 L 20.5 31.2 Z"
          fill={METAL.chrome.rubber}
          stroke={METAL.chrome.outline}
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <circle cx="27" cy="3.5" r="3" fill={CHROME.screw} stroke={METAL.chrome.outline} strokeWidth="1.3" />
        <circle cx="27" cy="3.5" r="1" fill={METAL.chrome.outline} />
      </g>
    </motion.g>
  )
}

export function ClawMechanism() {
  const {
    clawXControls,
    clawYControls,
    grabbedCapsuleControls,
    grabbedAnime,
    chuteX,
    machineState,
    activeMachine,
  } = useClawMachine()

  const holding = machineState === 'grabbing' || machineState === 'moving_y_up' || machineState === 'returning'
  const shake = machineState === 'grabbing'
  const movingY = machineState === 'moving_y_down' || machineState === 'moving_y_up'
  const busy = machineState !== 'idle' && machineState !== 'dispensed' && machineState !== 'empty'

  const leftPose: TargetAndTransition = shake
    ? { rotate: [OPEN.left, CLOSED.left - 3, CLOSED.left + 1, CLOSED.left], transition: { duration: 0.35, ease: 'easeInOut' } }
    : holding
      ? { rotate: CLOSED.left, transition: PRONG_IN }
      : { rotate: OPEN.left, transition: PRONG_OUT }

  const rightPose: TargetAndTransition = shake
    ? { rotate: [OPEN.right, CLOSED.right + 3, CLOSED.right - 1, CLOSED.right], transition: { duration: 0.35, ease: 'easeInOut' } }
    : holding
      ? { rotate: CLOSED.right, transition: PRONG_IN }
      : { rotate: OPEN.right, transition: PRONG_OUT }

  const backPose: TargetAndTransition = shake
    ? { scaleY: [OPEN.backScaleY, CLOSED.backScaleY, 0.94, CLOSED.backScaleY], transition: { duration: 0.35, ease: 'easeInOut' } }
    : holding
      ? { scaleY: CLOSED.backScaleY, transition: PRONG_IN }
      : { scaleY: OPEN.backScaleY, transition: PRONG_OUT }

  const headTilt = machineState === 'returning' ? 3 : machineState === 'moving_x' ? -2.5 : 0
  const ledColor = busy ? METAL.led.busy : METAL.led.idle
  const accentColor = activeMachine.theme.controlsAccent

  return (
    <motion.div
      animate={clawXControls}
      initial={{ x: chuteX }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 72,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 4,
        marginLeft: -36, // centrar sobre la coordenada X
        filter: 'drop-shadow(2px 4px 3px rgba(0,0,0,0.5))',
      }}
    >
      {/* Gradientes metálicos compartidos por todas las piezas del gancho */}
      <svg width={0} height={0} aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="wm-chrome" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={METAL.chrome.high} />
            <stop offset="32%" stopColor={METAL.chrome.mid} />
            <stop offset="72%" stopColor={METAL.chrome.body} />
            <stop offset="100%" stopColor={METAL.chrome.edge} />
          </linearGradient>
          <linearGradient id="wm-chrome-dark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={METAL.chrome.mid} />
            <stop offset="100%" stopColor={METAL.chrome.edge} />
          </linearGradient>
          <linearGradient id="wm-prong" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={METAL.chrome.high} />
            <stop offset="45%" stopColor={METAL.chrome.mid} />
            <stop offset="80%" stopColor={METAL.chrome.low} />
            <stop offset="100%" stopColor={METAL.chrome.edge} />
          </linearGradient>
          <radialGradient id="wm-screw">
            <stop offset="0%" stopColor={METAL.chrome.high} />
            <stop offset="100%" stopColor={METAL.chrome.edge} />
          </radialGradient>
          <radialGradient id="wm-pulley">
            <stop offset="0%" stopColor={METAL.chrome.high} />
            <stop offset="70%" stopColor={METAL.chrome.body} />
            <stop offset="100%" stopColor={METAL.chrome.edge} />
          </radialGradient>
        </defs>
      </svg>

      {/* 1. Carro deslizante montado sobre el riel superior (.claw-track) */}
      <svg
        data-claw="trolley"
        width={56}
        height={12}
        viewBox="0 0 56 12"
        style={{ overflow: 'visible', zIndex: 2 }}
      >
        <circle cx="12" cy="5" r="4" fill={CHROME.dark} stroke={METAL.chrome.outline} strokeWidth="1.4" />
        <circle cx="12" cy="5" r="1.4" fill={METAL.chrome.high} />
        <circle cx="44" cy="5" r="4" fill={CHROME.dark} stroke={METAL.chrome.outline} strokeWidth="1.4" />
        <circle cx="44" cy="5" r="1.4" fill={METAL.chrome.high} />

        <path
          d="M 14 1 H 42 L 46 5 V 10 H 10 V 5 Z"
          fill={CHROME.body}
          stroke={METAL.chrome.outline}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <rect x="16" y="2.5" width="24" height="2" rx="1" fill={METAL.chrome.high} opacity="0.75" />
        <rect x="21" y="6" width="14" height="2" rx="1" fill={accentColor} opacity="0.9" />
        <rect x="23" y="10" width="10" height="3.5" rx="1.5" fill={CHROME.dark} stroke={METAL.chrome.outline} strokeWidth="1.3" />
      </svg>

      {/* 2. Cable trenzado de acero extensible */}
      <motion.div
        data-claw="cable"
        animate={clawYControls}
        initial={{ height: 20 }}
        style={{
          width: 6,
          originY: 0,
          borderLeft: `1px solid ${METAL.chrome.outline}`,
          borderRight: `1px solid ${METAL.chrome.outline}`,
          backgroundImage:
            `repeating-linear-gradient(135deg, rgba(0,0,0,0.34) 0 2px, rgba(255,255,255,0.22) 2px 4px), ` +
            `linear-gradient(90deg, ${METAL.cable[0]}, ${METAL.cable[1]} 35%, ${METAL.cable[2]} 65%, ${METAL.cable[3]})`,
        }}
      />

      {/* 3. Cabezal (motor + collarín + tenazas + cápsula) con leve balanceo al desplazarse */}
      <motion.div
        animate={{ rotate: headTilt }}
        transition={{ type: 'spring', stiffness: 180, damping: 14 }}
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transformOrigin: '50% 0%',
        }}
      >
        <svg data-claw="motor" width={56} height={26} viewBox="0 0 56 26" style={{ overflow: 'visible', zIndex: 2 }}>
          <rect x="22" y="0" width="12" height="4" rx="1.5" fill={CHROME.dark} stroke={METAL.chrome.outline} strokeWidth="1.4" />

          <path
            d="M 8 3.5 H 48 L 53.5 8.5 V 18 L 48 22 H 8 L 2.5 18 V 8.5 Z"
            fill={CHROME.body}
            stroke={METAL.chrome.outline}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M 9 5 H 47 L 50 7.5 H 6 Z" fill={METAL.chrome.high} opacity="0.7" />

          <rect x="9" y="7.5" width="26" height="12" rx="3" fill={METAL.chrome.rubber} stroke={METAL.chrome.outline} strokeWidth="1.2" />

          <motion.g
            animate={movingY ? { rotate: 360 } : { rotate: 0 }}
            transition={movingY ? { duration: 0.7, repeat: Infinity, ease: 'linear' } : { duration: 0.25 }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          >
            <circle cx="22" cy="13.5" r="5" fill={CHROME.pulley} stroke={METAL.chrome.outline} strokeWidth="1.3" />
            <line x1="17.5" y1="13.5" x2="26.5" y2="13.5" stroke={METAL.chrome.outline} strokeWidth="1.2" />
            <line x1="22" y1="9" x2="22" y2="18" stroke={METAL.chrome.outline} strokeWidth="1.2" />
            <circle cx="22" cy="13.5" r="1.7" fill={METAL.chrome.high} stroke={METAL.chrome.outline} strokeWidth="0.9" />
          </motion.g>

          <rect x="37" y="8" width="12" height="2.4" rx="1" fill={accentColor} stroke={METAL.chrome.outline} strokeWidth="0.8" />

          <circle cx="6.5" cy="8" r="1.5" fill={CHROME.screw} stroke={METAL.chrome.outline} strokeWidth="0.8" />
          <circle cx="6.5" cy="17.5" r="1.5" fill={CHROME.screw} stroke={METAL.chrome.outline} strokeWidth="0.8" />
          <circle cx="49.5" cy="17.5" r="1.5" fill={CHROME.screw} stroke={METAL.chrome.outline} strokeWidth="0.8" />

          <circle data-claw="led" cx="43" cy="15.5" r="4.2" fill={ledColor} opacity="0.28" />
          <motion.circle
            cx="43"
            cy="15.5"
            r="2.6"
            fill={ledColor}
            stroke={METAL.chrome.outline}
            strokeWidth="0.9"
            animate={busy ? { opacity: [1, 0.2, 1] } : { opacity: 1 }}
            transition={busy ? { duration: 0.55, repeat: Infinity } : { duration: 0.2 }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          />

          <rect x="16" y="21" width="24" height="6" rx="2" fill={CHROME.dark} stroke={METAL.chrome.outline} strokeWidth="1.5" />
          <rect x="25.5" y="21.5" width="5" height="5" rx="1" fill={CHROME.body} stroke={METAL.chrome.outline} strokeWidth="1" />
        </svg>

        {/* Zona tenazas + cápsula */}
        <div style={{ position: 'relative', width: 72, height: 42, marginTop: -2 }}>
          <svg
            width={72}
            height={42}
            viewBox="0 0 72 42"
            style={{ position: 'absolute', inset: 0, zIndex: 0, overflow: 'visible' }}
          >
            <motion.g
              data-claw="back"
              animate={backPose}
              style={{ transformBox: 'view-box', transformOrigin: '36px 1px' }}
            >
              <path
                d="M 33.5 1 H 38.5 L 39.5 18 L 37.5 31 H 34.5 L 32.5 18 Z"
                fill={CHROME.dark}
                stroke={METAL.chrome.outline}
                strokeWidth="1.3"
                strokeLinejoin="round"
                opacity="0.72"
              />
              <rect x="34" y="26" width="4" height="5" rx="1.2" fill={METAL.chrome.rubber} />
            </motion.g>
          </svg>

          <motion.div
            data-claw="grab-capsule"
            animate={grabbedCapsuleControls}
            initial={{ opacity: 0, y: 0 }}
            style={{
              position: 'absolute',
              top: 2,
              left: '50%',
              width: 40,
              marginLeft: -20,
              zIndex: 1,
            }}
          >
            {grabbedAnime ? (
              <CapsuleBall color={grabbedAnime.capsuleColor} size={40} />
            ) : (
              <CapsuleBall color="transparent" size={40} />
            )}
          </motion.div>

          <svg
            data-claw="prongs"
            width={72}
            height={42}
            viewBox="0 0 72 42"
            style={{ position: 'absolute', inset: 0, zIndex: 2, overflow: 'visible' }}
          >
            <ClawArm side="left" pose={leftPose} />
            <ClawArm side="right" pose={rightPose} />
          </svg>
        </div>
      </motion.div>
    </motion.div>
  )
}
