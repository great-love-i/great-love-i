import { useEffect, useState } from "react";

export function useInViewport(elementRef) {
  const [intersect, setIntersect] = useState(false);

  useEffect(() => {
    if (!elementRef?.current) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      setIntersect(entry.isIntersecting);
    });
    observer.observe(elementRef.current);

    return () => observer.disconnect();
  }, [elementRef]);

  return intersect;
}
