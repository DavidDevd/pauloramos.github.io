/**
 * Reports when an element enters or leaves the screen, or a margin around it.
 * Returns the function that stops watching.
 */
export function watchVisibility(
  element: Element,
  onChange: (visible: boolean) => void,
  rootMargin = "0px",
) {
  const observer = new IntersectionObserver(
    (entries) => {
      // A busy page gets several changes in one call, oldest first. Reading the
      // first one means acting on where the visitor no longer is.
      const latest = entries[entries.length - 1];
      if (latest) onChange(latest.isIntersecting);
    },
    { rootMargin },
  );
  observer.observe(element);
  return () => observer.disconnect();
}
