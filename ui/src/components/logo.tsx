import styles from "./logo.module.css";

type LogoProps = {
  /** "full" = mark + wordmark, "mark" = compact mark only */
  variant?: "full" | "mark";
};

export default function Logo({ variant = "full" }: LogoProps) {
  const isMark = variant === "mark";

  return (
    <div className={isMark ? `${styles.brand} ${styles.mark}` : styles.brand}>
      <svg
        className={styles.logoMark}
        viewBox="0 0 44 44"
        role={isMark ? "img" : undefined}
        aria-label={isMark ? "Runvey" : undefined}
        aria-hidden={isMark ? undefined : true}
      >
        <rect className={styles.logoFrame} x="1" y="1" width="42" height="42" rx="12" />
        <path className={styles.logoEdge} d="M13.25 33.5 18.8 10.5M30.75 33.5 25.2 10.5" />
        <path className={styles.logoRunway} pathLength="24" d="M22 32.5V11.5" />
      </svg>

      {!isMark && <span className={styles.brandName}>Runvey</span>}
    </div>
  );
}
