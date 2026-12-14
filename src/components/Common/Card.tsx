import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

const Card = ({ children, className = '', hoverEffect = false }: CardProps) => {
  const baseClasses = 'bg-white rounded-lg p-4 shadow-card border border-gray-200/70 transition-colors';
  
  const cardVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
  };

  // Hover: a small lift, a soft shadow and a teal border tint.
  const hoverClasses = hoverEffect 
    ? 'transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-card-hover hover:border-teal-primary/25 z-10 hover:z-20' 
    : '';

  return (
    <motion.div 
      variants={cardVariants}
      initial="initial"
      animate="animate"
      className={`${baseClasses} ${hoverClasses} ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default Card;
