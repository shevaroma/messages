import { RefObject, useEffect, useState } from "react";

export default function useOnScreen(
  ref: RefObject<HTMLElement | null>,
  enabled = true,
) {
  const [isIntersecting, setIntersecting] = useState(false);

  useEffect(() => {
    if (!enabled || ref.current === null) return;
    const observer = new IntersectionObserver(([entry]) =>
      setIntersecting(entry.isIntersecting),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, enabled]);

  return isIntersecting;
}
