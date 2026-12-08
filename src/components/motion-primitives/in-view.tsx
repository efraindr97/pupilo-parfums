import * as React from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  type Transition,
  type UseInViewOptions,
  type Variant,
} from "motion/react";

export type InViewTag =
  | "div"
  | "section"
  | "article"
  | "aside"
  | "header"
  | "footer"
  | "main"
  | "ul"
  | "ol"
  | "li"
  | "span"
  | "p"
  | "figure";

export type InViewProps = {
  children: React.ReactNode;
  variants?: {
    hidden: Variant;
    visible: Variant;
  };
  transition?: Transition;
  viewOptions?: UseInViewOptions;
  as?: InViewTag;
  once?: boolean;
  className?: string;
  id?: string;
};

const defaultVariants: { hidden: Variant; visible: Variant } = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const defaultTransition: Transition = {
  duration: 0.55,
  ease: [0.16, 1, 0.3, 1],
};

export function InView({
  children,
  variants = defaultVariants,
  transition = defaultTransition,
  viewOptions,
  as = "div",
  once = true,
  className,
  id,
}: InViewProps) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const isInView = useInView(ref, {
    once,
    margin: "-48px 0px",
    ...viewOptions,
  });

  if (prefersReducedMotion) {
    const Tag = as as React.ElementType;
    return (
      <Tag id={id} className={className}>
        {children}
      </Tag>
    );
  }

  const MotionTag = motion[as] as typeof motion.div;

  return (
    <MotionTag
      ref={ref}
      id={id}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variants}
      transition={transition}
      className={className}
    >
      {children}
    </MotionTag>
  );
}
