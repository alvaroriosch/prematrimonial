type IconProps = {
  className?: string
}

export function IconRings({ className = 'size-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      aria-hidden="true"
    >
      <circle cx="9.25" cy="12" r="4.75" />
      <circle cx="14.75" cy="12" r="4.75" />
    </svg>
  )
}
