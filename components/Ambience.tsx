export default function Ambience({
  tone = "house",
  className = "",
}: {
  tone?: "house" | "warm";
  className?: string;
}) {
  const warm = tone === "warm";

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div className="dot-grid absolute inset-0" />
      <div className="spotlight absolute inset-0" />

      <div
        className={`absolute -top-24 -right-32 size-[560px] animate-aurora rounded-full blur-[150px] ${
          warm ? "bg-brass/[0.12]" : "bg-green-accent/[0.10]"
        }`}
      />
      <div
        className={`absolute -bottom-20 -left-40 size-[460px] animate-float-slow rounded-full blur-[150px] ${
          warm ? "bg-[#7B1E3A]/[0.14]" : "bg-brass/[0.07]"
        }`}
      />
      <div
        className={`absolute top-1/2 left-1/3 size-[300px] animate-aurora rounded-full blur-[130px] [animation-delay:3s] ${
          warm ? "bg-[#C8A24A]/[0.07]" : "bg-green-primary/[0.06]"
        }`}
      />
    </div>
  );
}
