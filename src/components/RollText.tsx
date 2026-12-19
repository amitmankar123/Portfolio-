/**
 * <RollText /> — each letter rolls up to reveal a duplicate on hover.
 * The parent must have the `group` class (so hovering the whole link triggers it).
 */
export default function RollText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`roll ${className}`} aria-hidden="true">
      {Array.from(text).map((ch, i) => (
        <span key={i} className="roll__char" data-char={ch} style={{ ['--i' as string]: i }}>
          {ch}
        </span>
      ))}
    </span>
  )
}

/** Accessible wrapper: screen readers get the plain label once. */
export function RollLabel({ text, className }: { text: string; className?: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <RollText text={text} className={className} />
    </>
  )
}
