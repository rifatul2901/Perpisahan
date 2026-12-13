import { motion, useReducedMotion } from 'framer-motion'
import { gate } from '../config/content.js'
import styles from './Gate.module.css'

const EASE = [0.22, 1, 0.36, 1]

export default function Gate({ onStart }) {
  const reduceMotion = useReducedMotion()

  const container = {
    hidden: {},
    show: {
      transition: { staggerChildren: reduceMotion ? 0 : 0.18, delayChildren: 0.2 },
    },
    exit: { opacity: 0, transition: { duration: 0.9, ease: EASE } },
  }

  const item = reduceMotion
    ? {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { duration: 0.35 } },
      }
    : {
        hidden: { opacity: 0, y: 16, filter: 'blur(10px)' },
        show: {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          transition: { duration: 1.2, ease: EASE },
        },
      }

  return (
    <motion.div
      className={styles.gate}
      variants={container}
      initial="hidden"
      animate="show"
      exit="exit"
    >
      <motion.p className={styles.hint} variants={item}>
        {gate.hint}
      </motion.p>

      <motion.button
        type="button"
        className={styles.cta}
        variants={item}
        onClick={onStart}
        aria-label={gate.ctaAria}
      >
        <span className={styles.ctaGlow} aria-hidden="true" />
        <span className={styles.ctaLabel}>{gate.cta}</span>
      </motion.button>
    </motion.div>
  )
}
