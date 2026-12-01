export function FortyTwoLogo({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 137 96"
      fill="currentColor"
      className={className}
      aria-label="42 Logo"
    >
      <path d="M75.774 0H50.471L0 50.619v20.386h50.471V96h25.303V50.619H25.56L75.774 0z" />
      <path d="M111.503 25.31L137 0h-25.497v25.31z" />
      <path d="M137 25.31l-25.497 25.309V75.93L137 50.619V25.31z" />
      <path d="M111.503 75.93L86.006 50.619V25.31l25.497 25.309V75.93z" />
    </svg>
  );
}
