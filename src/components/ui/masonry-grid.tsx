import * as React from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  useSpring,
} from 'framer-motion';
import { cn } from '@/lib/utils'; // Assuming you have a `cn` utility from shadcn

/**
 * Props for the MasonryGrid component.
 * @template T - The type of the items in the grid.
 */
interface MasonryGridProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  gap?: string;
  staggerDelay?: number;
}

// ✨ NEW: A self-contained GridItem component to handle advanced animations
const GridItem = ({ children }: { children: React.ReactNode }) => {
  const ref = React.useRef<HTMLDivElement>(null);

  // Motion values to track mouse position
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Spring animations for smoother transform changes
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 });

  // Transform mouse position into 3D rotation
  const rotateX = useTransform(
    mouseYSpring,
    [-0.5, 0.5],
    ['10deg', '-10deg']
  );
  const rotateY = useTransform(
    mouseXSpring,
    [-0.5, 0.5],
    ['-10deg', '10deg']
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const mouseX = e.clientX - left;
    const mouseY = e.clientY - top;
    // Normalize mouse position to a range of -0.5 to 0.5
    x.set(mouseX / width - 0.5);
    y.set(mouseY / height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformStyle: 'preserve-3d',
        perspective: '1000px',
      }}
      className="relative"
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileTap={{ scale: 0.95 }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

const MasonryGrid = <T,>({
  items,
  renderItem,
  className,
  gap = '1rem',
  staggerDelay = 0.05,
}: MasonryGridProps<T>) => {
  return (
    <div
      className={cn('w-full', className)}
      style={{ columnGap: gap }}
      role="list"
    >
      {items.map((item, index) => {
        const record = item as { _id?: string; id?: string | number; name?: string } | null;
        const itemKey = record?._id || record?.id || (record?.name ? `${record.name}-${index}` : index);

        return (
          <motion.div
            key={itemKey}
            className="mb-4 break-inside-avoid"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{
              duration: 0.45,
              ease: 'easeOut',
              delay: (index % 4) * staggerDelay,
            }}
            role="listitem"
          >
            {/* ✨ Using the new GridItem wrapper for the parallax effect */}
            <GridItem>{renderItem(item, index)}</GridItem>
          </motion.div>
        );
      })}
    </div>
  );
};

export default MasonryGrid;

