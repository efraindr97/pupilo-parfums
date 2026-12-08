import * as React from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
  type Variants,
} from "motion/react";
import { cn } from "@/lib/utils";

export type PresetType = "blur" | "fade-in-blur" | "scale" | "fade" | "slide";
export type PerType = "word" | "char" | "line";
export type TextEffectTag =
  | "p"
  | "span"
  | "div"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "blockquote"
  | "figcaption"
  | "li";

export type TextEffectProps = {
  children: React.ReactNode;
  per?: PerType;
  as?: TextEffectTag;
  variants?: {
    container?: Variants;
    item?: Variants;
  };
  className?: string;
  preset?: PresetType;
  delay?: number;
  speedReveal?: number;
  speedSegment?: number;
  trigger?: boolean;
  onAnimationComplete?: () => void;
  onAnimationStart?: () => void;
  segmentWrapperClassName?: string;
  containerTransition?: Transition;
  segmentTransition?: Transition;
  style?: React.CSSProperties;
};

const defaultStaggerTimes: Record<PerType, number> = {
  char: 0.03,
  word: 0.05,
  line: 0.1,
};

const defaultContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
  exit: {
    transition: { staggerChildren: 0.04, staggerDirection: -1 },
  },
};

const defaultItemVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const presetVariants: Record<PresetType, { container: Variants; item: Variants }> = {
  blur: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, filter: "blur(12px)" },
      visible: { opacity: 1, filter: "blur(0px)" },
      exit: { opacity: 0, filter: "blur(12px)" },
    },
  },
  "fade-in-blur": {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, y: 16, filter: "blur(10px)" },
      visible: { opacity: 1, y: 0, filter: "blur(0px)" },
      exit: { opacity: 0, y: 12, filter: "blur(10px)" },
    },
  },
  scale: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, scale: 0.85 },
      visible: { opacity: 1, scale: 1 },
      exit: { opacity: 0, scale: 0.85 },
    },
  },
  fade: {
    container: defaultContainerVariants,
    item: defaultItemVariants,
  },
  slide: {
    container: defaultContainerVariants,
    item: {
      hidden: { opacity: 0, y: 18 },
      visible: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: 18 },
    },
  },
};

function extractText(node: React.ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement(node)) {
    const props = node.props as {
      value?: unknown;
      children?: React.ReactNode;
      dangerouslySetInnerHTML?: { __html?: string };
    };
    if (typeof props.value === "string") {
      return props.value.replace(/<[^>]*>/g, "").trim();
    }
    if (typeof props.dangerouslySetInnerHTML?.__html === "string") {
      return props.dangerouslySetInnerHTML.__html.replace(/<[^>]*>/g, "").trim();
    }
    if (props.children !== undefined) {
      return extractText(props.children);
    }
  }
  return "";
}

function splitText(text: string, per: PerType): string[] {
  if (per === "line") return text.split("\n");
  return text.split(/(\s+)/);
}

function hasTransition(
  variant?: Variants[string],
): variant is Extract<Variants[string], { transition?: Transition }> {
  return Boolean(variant && typeof variant === "object" && "transition" in variant);
}

function createVariantsWithTransition(
  baseVariants: Variants,
  transition?: Transition & { exit?: Transition },
): Variants {
  if (!transition) return baseVariants;
  const { exit: exitTransition, ...mainTransition } = transition;

  return {
    ...baseVariants,
    visible: {
      ...baseVariants.visible,
      transition: {
        ...(hasTransition(baseVariants.visible) ? baseVariants.visible.transition : {}),
        ...mainTransition,
      },
    },
    exit: {
      ...baseVariants.exit,
      transition: {
        ...(hasTransition(baseVariants.exit) ? baseVariants.exit.transition : {}),
        ...mainTransition,
        ...(exitTransition ?? {}),
        staggerDirection: -1,
      },
    },
  };
}

interface AnimationComponentProps {
  segment: string;
  variants: Variants;
  per: PerType;
  segmentWrapperClassName?: string;
}

const AnimationComponent = React.memo(function AnimationComponent({
  segment,
  variants,
  per,
  segmentWrapperClassName,
}: AnimationComponentProps) {
  let content: React.ReactNode;

  if (per === "line") {
    content = (
      <motion.span variants={variants} className="block">
        {segment}
      </motion.span>
    );
  } else if (per === "word") {
    content = (
      <motion.span variants={variants} className="inline-block whitespace-pre">
        {segment}
      </motion.span>
    );
  } else {
    content = (
      <motion.span className="inline-block whitespace-pre">
        {segment.split("").map((char, charIndex) => (
          <motion.span
            key={`char-${charIndex}`}
            variants={variants}
            className="inline-block whitespace-pre"
          >
            {char}
          </motion.span>
        ))}
      </motion.span>
    );
  }

  if (!segmentWrapperClassName) {
    return content;
  }

  return (
    <span
      className={cn(
        per === "line" ? "block" : "inline-block",
        segmentWrapperClassName,
      )}
    >
      {content}
    </span>
  );
});

export function TextEffect({
  children,
  per = "word",
  as = "p",
  variants,
  className,
  preset = "fade-in-blur",
  delay = 0,
  speedReveal = 1,
  speedSegment = 1,
  trigger = true,
  onAnimationComplete,
  onAnimationStart,
  segmentWrapperClassName,
  containerTransition,
  segmentTransition,
  style,
}: TextEffectProps) {
  const prefersReducedMotion = useReducedMotion();
  const plainText = extractText(children);
  const segments = splitText(plainText, per);

  // Respect prefers-reduced-motion by rendering cleanly without blur/translation
  if (prefersReducedMotion) {
    const Tag = as as React.ElementType;
    return (
      <Tag className={className} style={style}>
        {plainText}
      </Tag>
    );
  }

  const MotionTag = motion[as] as typeof motion.p;

  const basePreset = presetVariants[preset];
  const stagger = defaultStaggerTimes[per] / speedReveal;
  const baseDuration = 0.36 / speedSegment;

  const computedVariants = {
    container: createVariantsWithTransition(variants?.container ?? basePreset.container, {
      staggerChildren: stagger,
      delayChildren: delay,
      ...containerTransition,
    }),
    item: createVariantsWithTransition(variants?.item ?? basePreset.item, {
      duration: baseDuration,
      ease: [0.16, 1, 0.3, 1],
      ...segmentTransition,
    }),
  };

  return (
    <AnimatePresence mode="popLayout">
      <MotionTag
        initial="hidden"
        animate={trigger ? "visible" : "hidden"}
        exit="exit"
        variants={computedVariants.container}
        className={className}
        onAnimationComplete={onAnimationComplete}
        onAnimationStart={onAnimationStart}
        style={style}
      >
        {per !== "line" ? <span className="visually-hidden">{plainText}</span> : null}
        <span aria-hidden={per !== "line" ? "true" : undefined}>
          {segments.map((segment, index) => (
            <AnimationComponent
              key={`${per}-${index}-${segment}`}
              segment={segment}
              variants={computedVariants.item}
              per={per}
              segmentWrapperClassName={segmentWrapperClassName}
            />
          ))}
        </span>
      </MotionTag>
    </AnimatePresence>
  );
}
