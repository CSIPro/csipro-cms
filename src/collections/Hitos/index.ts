import {
  revalidateFrontendCache,
  revalidateFrontendCacheOnDelete,
} from "@/hooks/cache-revalidation";
import { CollectionConfig } from "payload";

const fecha_minima = new Date(2014, 0, 1);

// Moments in the lab's history that aren't a project or an event (its
// founding, each generation, an award…). The website's "Nuestra historia"
// timeline mixes them with projects and events.
export const Hitos: CollectionConfig = {
  slug: "hitos",
  labels: {
    singular: "Hito",
    plural: "Hitos",
  },
  admin: {
    useAsTitle: "titulo",
    defaultColumns: ["titulo", "tipo", "fecha"],
    description:
      "Momentos de la historia de CSI PRO que aparecen en la línea del tiempo de la página Nosotros. Los proyectos y eventos se agregan solos; aquí van los demás.",
  },
  hooks: {
    afterChange: [revalidateFrontendCache],
    afterDelete: [revalidateFrontendCacheOnDelete],
  },
  // Anyone can read them; only people signed in to the panel can change them.
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  defaultSort: "fecha",
  fields: [
    {
      name: "titulo",
      label: "Título",
      type: "text",
      required: true,
      admin: {
        description: "Ejemplo: Nace CSI PRO",
      },
    },
    {
      name: "tipo",
      label: "Tipo",
      type: "select",
      required: true,
      defaultValue: "logro",
      options: [
        { label: "Fundación", value: "fundacion" },
        { label: "Generación", value: "generacion" },
        { label: "Logro", value: "logro" },
      ],
      admin: {
        description: "Define el color y el icono del hito en la línea del tiempo.",
      },
    },
    {
      name: "fecha",
      label: "Fecha",
      type: "date",
      required: true,
      admin: {
        description: "Dónde aparece el hito en la línea del tiempo.",
        date: {
          minDate: fecha_minima,
          pickerAppearance: "monthOnly",
          displayFormat: "MMMM yyyy",
        },
      },
    },
    {
      name: "solo_anio",
      label: "Mostrar solo el año",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Muestra «2017» en lugar de «ene 2017», para cuando no se sabe el mes.",
      },
    },
    {
      name: "descripcion",
      label: "Descripción",
      type: "textarea",
      required: true,
      maxLength: 200,
      admin: {
        description: "Una o dos líneas.",
      },
    },
    {
      name: "imagen",
      label: "Imagen",
      type: "upload",
      relationTo: "media",
      admin: {
        description: "Opcional. Una foto (no un logo); se recorta dejando arriba las caras.",
      },
    },
    {
      name: "enlace",
      label: "Enlace",
      type: "text",
      admin: {
        description: "Opcional. Página que abre la tarjeta, por ejemplo /miembros o https://…",
      },
    },
  ],
};
