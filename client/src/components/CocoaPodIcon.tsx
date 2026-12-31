export function CocoaPodIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="16" cy="17" rx="9" ry="12" fill="#8B4513" stroke="#FDE68A" strokeWidth="1.8" />
      <path d="M16 5C13 9 13 24 16 29" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M16 5C19 9 19 24 16 29" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M16 3C16 1.5 18 1 19.5 2.5" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
      <circle cx="13" cy="13" r="1.5" fill="#FEF08A" />
    </svg>
  );
}
