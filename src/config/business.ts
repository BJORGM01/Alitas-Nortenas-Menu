import type { Business } from "./activation";

/** Datos del negocio. Lo provisional se confirma con el dueño antes de activar. */
export const business: Business = {
  name: "Alitas Norteñas",
  address: "Javier Mina #103, Fresnillo, Zacatecas",
  phone: "4931433020",
  whatsappVerified: true,
  demoToBusiness: true,
  hours: { days: [0, 1, 2, 4, 5, 6], open: "19:00", close: "22:30" },
  hoursConfirmed: false,
  privacyContact: null,
  instagram: "https://www.instagram.com/alitasnortenas.fllo/",
};
