import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

export function useCountUp(target, { duration = 1600, decimals } = {}) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const auto = decimals ?? (Number.isInteger(target) ? 0 : (String(target).split(".")[1] || "").length);
  useEffect(() => {
    if (!inView) return;
    let raf; const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(eased * target);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration]);
  const display = auto ? value.toFixed(auto) : Math.round(value).toLocaleString("en-IN");
  return { ref, display };
}

export default function CountUp({ value, prefix = "", suffix = "", className = "" }) {
  const { ref, display } = useCountUp(value);
  return (
    <span ref={ref} className={className}>{prefix}{display}{suffix}</span>
  );
}
