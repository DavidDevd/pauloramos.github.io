/**
 * Calls back once, as soon as nothing has scrolled for a moment. Work that
 * holds the page up is only noticed while something moves.
 * Returns the function that cancels the wait.
 */
export function onScrollPause(
  callback: () => void,
  quiet = 180,
  source: EventTarget = window,
) {
  const cancel = () => {
    clearTimeout(timer);
    source.removeEventListener("scroll", restart);
  };
  const finish = () => {
    cancel();
    callback();
  };
  const restart = () => {
    clearTimeout(timer);
    timer = setTimeout(finish, quiet);
  };
  let timer = setTimeout(finish, quiet);
  source.addEventListener("scroll", restart, { passive: true });
  return cancel;
}
