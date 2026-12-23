export const KINDS = ["cloud", "product", "ai"] as const;
export type Kind = (typeof KINDS)[number];

/**
 * A project on the ship and in the projects grid. The colour is only for its
 * container on the ship; without a cover, a steel container stands in.
 */
export type Cargo = { slug: string; label: string; color: string; ink: string; kind: Kind; cover?: string };

const WHITE = "#ffffff";
const DARK = "#1f1406";

/** In loading order: top row first, three containers per row. */
export const CARGO: readonly Cargo[] = [
  { slug: "devops-observability-platform", label: "Observability", color: "#efb02e", ink: DARK, kind: "cloud", cover: "/demos/devops-observability-platform/grafana-dashboard.webp" },
  { slug: "gitops-eks-platform", label: "GitOps EKS", color: "#c93522", ink: WHITE, kind: "cloud", cover: "/demos/gitops-eks-platform/cover.webp" },
  { slug: "cityvoice", label: "CityVoice", color: "#2a57b8", ink: WHITE, kind: "cloud" },
  { slug: "verdustry-social", label: "Verdustry", color: "#27754f", ink: WHITE, kind: "product", cover: "/demos/verdustry-social/shot-1.webp" },
  { slug: "carnova", label: "Carnova", color: "#ee8136", ink: DARK, kind: "product", cover: "/demos/carnova/home.webp" },
  { slug: "dawrek", label: "Dawrek", color: "#7a3f8f", ink: WHITE, kind: "ai", cover: "/demos/dawrek/staff.webp" },
  { slug: "automotive-ml", label: "Automotive ML", color: "#e9eeec", ink: DARK, kind: "ai" },
  { slug: "sabeel", label: "Sabeel", color: "#f0bdb0", ink: DARK, kind: "product" },
  { slug: "readdly", label: "Readdly", color: "#24414b", ink: WHITE, kind: "product" },
];

export function cargoOf(slug: string): Cargo {
  return CARGO.find((c) => c.slug === slug) ?? CARGO[0]!;
}
