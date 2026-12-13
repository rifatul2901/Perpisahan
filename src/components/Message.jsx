import { motion, useReducedMotion } from 'framer-motion'
import { textMotion } from '../config/timeline.js'
import styles from './Message.module.css'

const EASE = [0.22, 1, 0.36, 1]

// Satu baris ucapan. Muncul: fade + blur ke tajam + sedikit naik.
// Keluar: fade halus. Hanya satu Message hidup pada satu waktu
// (diatur AnimatePresence mode="wait" di App).
export default function Message({ text }) {
  const reduceMotion = useReducedMotion()

  const variants = {
    hidden: reduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: 18, filter: 'blur(12px)' },
    show: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: reduceMotion ? 0.4 : textMotion.enter,
        ease: EASE,
      },
    },
    out: {
      opacity: 0,
      y: reduceMotion ? 0 : -10,
      filter: reduceMotion ? 'blur(0px)' : 'blur(8px)',
      transition: {
        duration: reduceMotion ? 0.3 : textMotion.exit,
        ease: EASE,
      },
    },
  }

  return (
    <motion.p
      className={styles.message}
      variants={variants}
      initial="hidden"
      animate="show"
      exit="out"
    >
      {text}
    </motion.p>
  )
}
