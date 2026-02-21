import { motion } from 'framer-motion';
import React from 'react';

// Animation variants
export const fadeInVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } }
};

export const slideInVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export const slideInLeftVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.5 } }
};

export const scaleInVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } }
};

export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

export const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

// Animated button component
export const AnimatedButton = ({ 
  children, 
  onClick, 
  className = '', 
  variant = 'primary',
  disabled = false,
  ...props 
}) => {
  const variantStyles = {
    primary: 'bg-blue-500 hover:bg-blue-600 text-white',
    secondary: 'bg-gray-500 hover:bg-gray-600 text-white',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
    success: 'bg-green-500 hover:bg-green-600 text-white',
    outline: 'border-2 border-blue-500 text-blue-500 hover:bg-blue-50'
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.05 }}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      onClick={onClick}
      disabled={disabled}
      className={`
        px-4 py-2 rounded-lg font-medium transition-all duration-200
        ${variantStyles[variant]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.button>
  );
};

// Animated card component
export const AnimatedCard = ({ 
  children, 
  className = '', 
  onClick = null,
  hoverScale = true,
  ...props 
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={slideInVariants}
      whileHover={hoverScale ? { scale: 1.02, y: -5 } : {}}
      onClick={onClick}
      className={`
        bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Loading spinner with animation
export const AnimatedLoader = ({ size = 'md', text = 'Loading...' }) => {
  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-14 h-14'
  };

  return (
    <motion.div className="flex flex-col items-center justify-center gap-4">
      <motion.div
        className={`${sizes[size]} border-4 border-blue-500 border-t-transparent rounded-full`}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
      {text && <p className="text-gray-600 text-sm">{text}</p>}
    </motion.div>
  );
};

// Notification badge with animation
export const NotificationBadge = ({ count, className = '' }) => {
  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      className={`
        absolute -top-2 -right-2 bg-red-500 text-white rounded-full
        w-6 h-6 flex items-center justify-center text-xs font-bold
        ${className}
      `}
    >
      <motion.span
        animate={count > 0 ? { scale: [1, 1.2, 1] } : {}}
        transition={{ duration: 0.5, repeat: Infinity }}
      >
        {count > 99 ? '99+' : count}
      </motion.span>
    </motion.div>
  );
};

// Toast notification
export const Toast = ({ message, type = 'info', onClose, duration = 3000 }) => {
  React.useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const typeStyles = {
    info: 'bg-blue-500',
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`${typeStyles[type]} text-white px-6 py-3 rounded-lg shadow-lg`}
    >
      {message}
    </motion.div>
  );
};

// Animated modal
export const AnimatedModal = ({ 
  isOpen, 
  onClose, 
  title, 
  children,
  size = 'md'
}) => {
  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl'
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className={`bg-white rounded-lg shadow-xl ${sizes[size]} p-6`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
};

// Smooth counter animation
export const AnimatedCounter = ({ 
  from = 0, 
  to = 100, 
  duration = 2,
  suffix = ''
}) => {
  const [count, setCount] = React.useState(from);

  React.useEffect(() => {
    const steps = 60;
    const stepDuration = (duration * 1000) / steps;
    const stepValue = (to - from) / steps;
    let current = from;
    let step = 0;

    const interval = setInterval(() => {
      if (step < steps) {
        current += stepValue;
        setCount(Math.round(current));
        step++;
      } else {
        setCount(to);
        clearInterval(interval);
      }
    }, stepDuration);

    return () => clearInterval(interval);
  }, [from, to, duration]);

  return <span>{count}{suffix}</span>;
};

// Animated progress bar
export const AnimatedProgressBar = ({ 
  progress = 0, 
  color = 'blue',
  showLabel = true,
  animated = true
}) => {
  const colorStyles = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500'
  };

  return (
    <div className="w-full">
      <div className="w-full bg-gray-200 rounded-full h-2">
        <motion.div
          className={`h-2 rounded-full ${colorStyles[color]}`}
          animate={{ width: `${progress}%` }}
          transition={{ duration: animated ? 0.5 : 0 }}
        />
      </div>
      {showLabel && (
        <p className="text-sm text-gray-600 mt-1">{progress}% Complete</p>
      )}
    </div>
  );
};

// Hover scale effect wrapper
export const HoverScale = ({ children, scale = 1.05, ...props }) => {
  return (
    <motion.div
      whileHover={{ scale }}
      transition={{ duration: 0.2 }}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Fade in on scroll
export const FadeInOnScroll = ({ children, delay = 0 }) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { 
          opacity: 1, 
          y: 0, 
          transition: { delay, duration: 0.5 }
        }
      }}
    >
      {children}
    </motion.div>
  );
};

export default {
  AnimatedButton,
  AnimatedCard,
  AnimatedLoader,
  NotificationBadge,
  Toast,
  AnimatedModal,
  AnimatedCounter,
  AnimatedProgressBar,
  HoverScale,
  FadeInOnScroll,
  fadeInVariants,
  slideInVariants,
  containerVariants,
  itemVariants
};
