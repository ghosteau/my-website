/** One block in the project's color (`--accent`, set by `data-accent`). It
 *  ties a name to the shape in the hero. Decorative, so hidden from readers. */
export function Cube() {
  return (
    <svg className="cube" viewBox="0 0 14 16" aria-hidden="true" focusable="false">
      <path className="cube-top" d="M7 0 14 4 7 8 0 4Z" />
      <path className="cube-left" d="M0 4 7 8V16L0 12Z" />
      <path className="cube-right" d="M14 4 7 8V16L14 12Z" />
    </svg>
  );
}
