import { motion, useReducedMotion } from 'framer-motion'
import { messages, people } from '../config/content.js'
import styles from './Names.module.css'

const EASE = [0.22, 1, 0.36, 1]
const TILT = [
  '-1.4deg',
  '1.1deg',
  '-0.6deg',
  '1.5deg',
  '-1.1deg',
  '0.7deg',
  '-1.6deg',
  '0.9deg',
  '-0.4deg',
  '1.3deg',
  '-0.9deg',
]

// "Terima kasih untuk:" + 11 kartu karakter.
// Nama dan kartu muncul satu per satu mengikuti jam lagu:
// revealAt = cue.start + introDelay + index * stagger.
// Semua kartu tetap ter-render (tak terlihat) agar tata letak tidak bergeser.
export default function Names({ cue, time }) {
  const reduceMotion = useReducedMotion()

  const introDelay = cue.introDelay ?? 1.2
  const stagger = cue.stagger ?? 1.4

  return (
    <motion.div
      className={styles.names}
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        transition: { duration: reduceMotion ? 0.3 : 0.7, ease: EASE },
      }}
      exit={{
        opacity: 0,
        transition: { duration: reduceMotion ? 0.25 : 0.85, ease: EASE },
      }}
    >
      <p className={styles.intro}>{messages.namesIntro}</p>

      <ul className={styles.grid}>
        {people.map((person, index) => {
          const revealAt = cue.start + introDelay + index * stagger
          const revealed = time >= revealAt

          return (
            <motion.li
              key={person.name}
              className={styles.card}
              style={{ '--tilt': TILT[index % TILT.length] }}
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 16, scale: 0.92, filter: 'blur(8px)' }
              }
              animate={
                revealed
                  ? {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      filter: 'blur(0px)',
                      transition: {
                        duration: reduceMotion ? 0.3 : 0.9,
                        ease: EASE,
                      },
                    }
                  : undefined
              }
            >
              <span className={styles.name}>{person.name}</span>
            </motion.li>
          )
        })}
      </ul>
    </motion.div>
  )
}
