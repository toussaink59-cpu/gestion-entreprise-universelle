// Remplace `next/font/local` sous Vitest : cette fonction n'existe qu'à la
// compilation Next.js (transformation SWC). Le stub renvoie les mêmes champs.
export default function localFont(options: { variable?: string }) {
  return {
    className: "police-test",
    variable: options.variable ? `police-test${options.variable}` : "police-test",
    style: { fontFamily: "test" },
  };
}
