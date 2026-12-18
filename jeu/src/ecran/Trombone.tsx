/** Un trombone, vu de face. Celui qui s'en sert dit ou il pince. */
export function Trombone({ className }: { className?: string }) {
  const fil = "M27 30V74a11 11 0 0 1-22 0V17a8.5 8.5 0 0 1 17 0V66a4.5 4.5 0 0 1-9 0V30";
  return (
    <svg className={className} viewBox="0 0 32 90" fill="none" strokeLinecap="round" data-testid="trombone" aria-hidden="true">
      <path d={fil} stroke="#0c0b0a" strokeWidth="6" />
      <path d={fil} stroke="#d6d1c6" strokeWidth="3" />
    </svg>
  );
}
