import { motion, useReducedMotion } from 'framer-motion';

/**
 * Renders a handmade crochet product suspended from a metal hook on a rail.
 * Pivots from the top hook (50% 0%) for realistic pendulum breeze motion.
 */
export default function HangingCrochetProduct({
  image,
  alt,
  isDarkImage = false,
  className = '',
  imgClassName = '',
  phaseOffset = 0,
  duration = 5.4,
  amplitude = 1.8,
  showHook = true,
  hookColor = '#555555',
  hoverBoost = true,
  onClick,
}) {
  const shouldReduceMotion = useReducedMotion();

  const swayTransition = shouldReduceMotion
    ? {}
    : {
        rotate: {
          repeat: Infinity,
          duration,
          ease: 'easeInOut',
          delay: phaseOffset,
        },
        y: {
          repeat: Infinity,
          duration: duration * 0.85,
          ease: 'easeInOut',
          delay: phaseOffset * 0.7,
        },
        skewX: {
          repeat: Infinity,
          duration: duration * 1.15,
          ease: 'easeInOut',
          delay: phaseOffset * 0.5,
        },
      };

  return (
    <motion.div
      onClick={onClick}
      style={{ transformOrigin: '50% 0%' }}
      animate={
        shouldReduceMotion
          ? {}
          : {
              rotate: [-amplitude, amplitude, -amplitude],
              y: [0, 3, 0],
              skewX: [-0.35, 0.35, -0.35],
            }
      }
      transition={swayTransition}
      whileHover={
        hoverBoost && !shouldReduceMotion
          ? {
              scale: 1.035,
              rotate: amplitude * 1.6,
              transition: { type: 'spring', stiffness: 180, damping: 14 },
            }
          : undefined
      }
      className={`relative select-none flex flex-col items-center ${className}`}
    >
      {showHook && (
        <svg
          viewBox="0 0 36 32"
          className="w-7 h-6 -mb-2.5 z-10 pointer-events-none shrink-0"
          fill="none"
          aria-hidden="true"
        >
          {/* Metal hook wrapping over the rail */}
          <path
            d="M18 3C13.5 3 11 6.2 11 9.5C11 12.6 13.8 14.5 16.5 16.2C18 17.1 18 19 18 22V30"
            stroke={hookColor}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="18" cy="3" r="1.5" fill={hookColor} />
        </svg>
      )}

      <img
        src={image}
        alt={alt}
        draggable={false}
        className={`w-full h-auto object-contain pointer-events-none ${
          isDarkImage ? 'mix-blend-lighten' : 'mix-blend-multiply'
        } ${imgClassName}`}
      />
    </motion.div>
  );
}
