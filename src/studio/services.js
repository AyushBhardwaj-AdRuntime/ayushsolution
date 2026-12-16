import catalogue from "../data/service-content.json" with { type: "json" };

export const services = catalogue.services;
export const getService = (slug) => services.find((service) => service.slug === slug);

const legacyServices = new Map([
  ["startup-stack", "websites"],
  ["figma-react", "websites"],
  ["bug-fixes", "visibility"],
  ["custom-systems", "web-apps"],
]);

export function selectedService(search, hash) {
  const params = new URLSearchParams(search);
  if (params.has("service")) {
    const requested = params.get("service");
    return getService(requested)?.slug ?? legacyServices.get(requested) ?? "";
  }
  const option = params.get("option") ?? hash?.slice(1);
  return legacyServices.get(option) ?? "";
}
