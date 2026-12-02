type IconProps = {
  className?: string
}

export function IconCross({ className = 'size-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 3.25v17.5M7.25 8.25h9.5" />
    </svg>
  )
}
