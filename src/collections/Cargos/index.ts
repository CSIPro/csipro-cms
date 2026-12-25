import { revalidateCargoMembersCache } from "@/hooks/cache-revalidation";
import { CollectionConfig } from "payload";

export const Cargos: CollectionConfig = {
  slug: "cargos",
  labels: {
    singular: "Cargo",
    plural: "Cargos",
  },
  admin: {
    useAsTitle: "nombre",
    defaultColumns: ["nombre", "descripcion", "es_liderazgo"],
  },
  // There is no afterDelete: the database rejects deleting a cargo that a member has.
  hooks: {
    afterChange: [revalidateCargoMembersCache],
  },
  // Anyone can read them; only people signed in to the panel can change them.
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "nombre",
      label: "Nombre",
      type: "text",
      required: true,
    },
    {
      name: "descripcion",
      label: "Descripción",
      type: "richText",
      required: true,
    },
    {
      name: "es_liderazgo",
      label: "Es un cargo de liderazgo",
      type: "checkbox",
      defaultValue: false,
      admin: {
        description: "Marca los cargos que el sitio web destaca como liderazgo.",
      },
    },
  ],
};
