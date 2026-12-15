export type ServiceKey = "road" | "air" | "ocean" | "parcels";

export type Service = {
  key: ServiceKey;
  title: string;
  shortTitle: string;
  image: string;
  alt: string;
  description: string;
  bestFor: string;
  features: string[];
};

export const services: Service[] = [
  {
    key: "road",
    title: "Road freight",
    shortTitle: "By land",
    image: "/images/road-freight.jpg",
    alt: "Orange articulated freight truck travelling on an open highway at sunrise",
    description:
      "Flexible road transport for pallets, part loads and full loads, with coordinated collection and delivery.",
    bestFor: "Regional distribution, palletised goods and scheduled business deliveries.",
    features: ["Full and part loads", "Collection planning", "Door-to-door coordination"],
  },
  {
    key: "air",
    title: "Air freight",
    shortTitle: "By air",
    image: "/images/air-freight.jpg",
    alt: "Wide-body cargo aircraft being loaded with freight on an airport apron",
    description:
      "Priority air cargo coordination for time-sensitive shipments that need a fast, carefully managed journey.",
    bestFor: "Urgent parts, high-value goods and time-critical international shipments.",
    features: ["Airport-to-airport", "Door-to-door options", "Customs coordination"],
  },
  {
    key: "ocean",
    title: "Ocean freight",
    shortTitle: "By ship",
    image: "/images/global-freight-hero.jpg",
    alt: "Container ship, cargo aircraft and trucks at an international freight terminal",
    description:
      "Practical container shipping for larger consignments, connecting major ports with onward inland transport.",
    bestFor: "Full containers, shared container loads and planned international replenishment.",
    features: ["FCL and LCL options", "Port coordination", "Onward road transport"],
  },
  {
    key: "parcels",
    title: "Cargo & packages",
    shortTitle: "By cargo",
    image: "/images/package-handling.jpg",
    alt: "Cardboard shipping packages moving through a bright fulfilment warehouse",
    description:
      "Careful handling for packaged cargo, from individual cartons to consolidated multi-package shipments.",
    bestFor: "E-commerce orders, cartons, samples and consolidated business packages.",
    features: ["Package consolidation", "Protective handling", "Milestone tracking"],
  },
];

export const navigation = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/services" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
] as const;
