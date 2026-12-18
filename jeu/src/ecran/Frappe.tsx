/** La porte du bureau, vue de l'interieur : du verre depoli, son titre a l'envers, et une ombre qui frappe trois coups. */
import styles from "./frappe.module.css";

export function Frappe({ titre }: { titre: string }) {
  return (
    <svg className={styles.porte} viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="frappe-verre" cx="0.5" cy="0.42" r="0.75">
          <stop offset="0" stopColor="#f6efdc" />
          <stop offset="0.55" stopColor="#d3cbb9" />
          <stop offset="1" stopColor="#66616a" />
        </radialGradient>
        <linearGradient id="frappe-sol" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d3cbb9" stopOpacity="0.5" />
          <stop offset="1" stopColor="#d3cbb9" stopOpacity="0" />
        </linearGradient>
        <filter id="frappe-flou" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
        <filter id="frappe-pres" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.1" />
        </filter>
        <clipPath id="frappe-carreau">
          <path d="M214 34H426V238H214Z" />
        </clipPath>
      </defs>
      <path d="M0 0H640V360H0Z" fill="#0c0b10" />
      {/* Le mur, la plinthe, et le bois de la porte. */}
      <path d="M0 0H168V330H0ZM472 0H640V330H472Z" fill="#1f1d27" />
      <path d="M0 236H168V330H0ZM472 236H640V330H472Z" fill="#16141b" />
      <path d="M0 232H168V237H0ZM472 232H640V237H472Z" fill="#3b3844" />
      <path d="M168 0H182V330H168ZM458 0H472V330H458Z" fill="#3b3844" />
      <path d="M186 6H454V330H186Z" fill="#262028" />
      <path d="M186 6H190V330H186Z" fill="#66616a" opacity="0.5" />
      <path d="M220 258H420V318H220Z" fill="#1a161c" stroke="#3b3844" strokeWidth="3" />
      {/* Le verre, allume par le couloir. */}
      <path d="M206 26H434V246H206Z" fill="#0c0b10" />
      <path d="M214 34H426V238H214Z" fill="url(#frappe-verre)" />
      <g clipPath="url(#frappe-carreau)">
        <g filter="url(#frappe-flou)" fill="#1f1d27">
          {/* Un petit chapeau, la voilette, le col du manteau. */}
          <path d="M290 108C286 88 300 78 322 78C344 77 354 86 352 102L350 108Z" />
          <path d="M294 106C290 134 300 154 320 156C340 156 350 136 348 106Z" />
          <path d="M306 146H334V176H306Z" />
          <path d="M284 176C292 160 304 164 320 176C336 164 350 160 357 176C384 182 398 198 402 244H236C240 198 258 182 284 176Z" />
        </g>
        <g className={styles.main}>
          <path d="M392 246C404 214 400 188 384 168L368 178C380 200 378 222 366 246Z" fill="#1f1d27" filter="url(#frappe-flou)" />
          <path
            d="M360 148C362 138 374 134 384 138C394 141 397 151 394 161L389 176L367 178L362 166C359 160 358 154 360 148Z"
            fill="#b01020"
            filter="url(#frappe-pres)"
          />
        </g>
        {/* Des reflets dans le verre. */}
        <path d="M214 34H262L214 130Z" fill="#fff" opacity="0.16" />
        <path d="M426 238H392L426 168Z" fill="#fff" opacity="0.1" />
      </g>
      {/* On est du mauvais cote pour lire. */}
      <text
        transform="translate(640 0) scale(-1 1)"
        x="320"
        y="66"
        textAnchor="middle"
        className={styles.titre}
        textLength={titre.length > 11 ? 190 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {titre.toUpperCase()}
      </text>
      <circle cx="442" cy="262" r="8" fill="#9d978f" />
      <circle cx="440" cy="260" r="3" fill="#f6efdc" />
      <path d="M0 330H640V360H0Z" fill="#08070b" />
      <path d="M214 330H426L470 360H170Z" fill="url(#frappe-sol)" />
    </svg>
  );
}
