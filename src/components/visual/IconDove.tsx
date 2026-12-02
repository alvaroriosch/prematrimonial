type IconProps = {
  className?: string
}

export function IconDove({ className = 'size-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 72 40"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 24 5 19" />
      <path d="M22 28 7 34" />
      <ellipse cx="36" cy="26" rx="16" ry="7" />
      <path d="M28 24c5-8 14-9 18-2" />
      <circle cx="52" cy="20" r="5" />
      <path d="M56.2 19.2 66 21.2 56.4 23" />
      <circle cx="53.2" cy="19.2" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  )
}
