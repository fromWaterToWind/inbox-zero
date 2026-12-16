// Fork: ↓/↑ move through the list even while a mail is open (like Apple Mail).
// Only when focus is inside the open mail do the arrows scroll its text.
const ARROW_KEYS = new Set(["ArrowDown", "ArrowUp"]);
const READER_CONTENT = "[data-thread-message-id]";

export function arrowScrollsOpenMail(
  event: KeyboardEvent | undefined,
): boolean {
  if (!event || !ARROW_KEYS.has(event.key)) return false;
  return (
    event.target instanceof Element && !!event.target.closest(READER_CONTENT)
  );
}
