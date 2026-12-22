/** How each project is painted: its container on the ship and its page. */
export type Cargo = { slug: string; label: string; color: string; ink: string };

const WHITE = "#ffffff";
const DARK = "#1f1406";

/** In loading order: top row first, three containers per row. */
export const CARGO: readonly Cargo[] = [
  { slug: "devops-observability-platform", label: "Observability", color: "#efb02e", ink: DARK },
  { slug: "gitops-eks-platform", label: "GitOps EKS", color: "#c93522", ink: WHITE },
  { slug: "cityvoice", label: "CityVoice", color: "#2a57b8", ink: WHITE },
  { slug: "verdustry-social", label: "Verdustry", color: "#27754f", ink: WHITE },
  { slug: "carnova", label: "Carnova", color: "#ee8136", ink: DARK },
  { slug: "dawrek", label: "Dawrek", color: "#7a3f8f", ink: WHITE },
  { slug: "automotive-ml", label: "Automotive ML", color: "#e9eeec", ink: DARK },
  { slug: "sabeel", label: "Sabeel", color: "#f0bdb0", ink: DARK },
  { slug: "readdly", label: "Readdly", color: "#24414b", ink: WHITE },
];

export function cargoOf(slug: string): Cargo {
  return CARGO.find((c) => c.slug === slug) ?? CARGO[0]!;
}
