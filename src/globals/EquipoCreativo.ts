import { revalidateFrontendGlobal } from "@/hooks/cache-revalidation";
import { GlobalConfig } from "payload";

// The website's "Equipo Creativo" page: the photo arc under the title and the
// cards of the people who designed and built the site. One page, so a global.
export const EquipoCreativo: GlobalConfig = {
  slug: "equipo-creativo",
  label: "Equipo creativo",
  admin: {
    description: "Contenido de la página Equipo Creativo del sitio.",
  },
  hooks: {
    afterChange: [revalidateFrontendGlobal],
  },
  // Anyone can read it; only people signed in to the panel can change it.
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  fields: [
    {
      name: "fotos",
      label: "Fotos del carrusel",
      labels: { singular: "Foto", plural: "Fotos" },
      type: "array",
      admin: {
        description:
          "Las fotos en arco debajo del título, de izquierda a derecha. La del centro empieza al frente. Se recortan en cuadrado.",
      },
      fields: [
        {
          name: "imagen",
          label: "Imagen",
          type: "upload",
          relationTo: "media",
          required: true,
        },
      ],
    },
    {
      name: "integrantes",
      label: "Integrantes",
      labels: { singular: "Integrante", plural: "Integrantes" },
      type: "array",
      admin: {
        description: "Las tarjetas del equipo, en el orden en que aparecen.",
      },
      fields: [
        {
          name: "miembro",
          label: "Miembro",
          type: "relationship",
          relationTo: "miembros",
          required: true,
          admin: {
            description: "La tarjeta usa su nombre y abre su perfil.",
          },
        },
        {
          name: "puesto",
          label: "Puesto y periodo",
          type: "text",
          required: true,
          admin: {
            description: "Ejemplo: Presidencia 2023–2025",
          },
        },
        {
          name: "especialidades",
          label: "Especialidades",
          type: "text",
          hasMany: true,
          admin: {
            description: "Lo que hizo en el sitio. Ejemplo: Diseño UX/UI, Full Stack",
          },
        },
        {
          name: "foto",
          label: "Foto",
          type: "upload",
          relationTo: "media",
          admin: {
            description:
              "Opcional. Mejor un recorte con fondo transparente (PNG), vertical. Si la dejas vacía, usa la foto de su perfil.",
          },
        },
        {
          name: "color",
          label: "Color de fondo",
          type: "select",
          defaultValue: "default",
          options: [
            { label: "Morado", value: "default" },
            { label: "Rosa", value: "pink" },
            { label: "Naranja", value: "orange" },
            { label: "Cian", value: "cyan" },
            { label: "Lila", value: "lightPurple" },
            { label: "Rojo", value: "red" },
            { label: "Verde", value: "green" },
          ],
        },
        {
          name: "encuadre",
          label: "Encuadre de la foto",
          type: "group",
          admin: {
            description:
              "Opcional. Para que todas las caras queden del mismo tamaño y altura.",
          },
          fields: [
            {
              type: "row",
              fields: [
                {
                  name: "zoom",
                  label: "Zoom",
                  type: "number",
                  min: 1,
                  max: 3,
                  admin: { step: 0.05, description: "1 = sin zoom" },
                },
                {
                  name: "x",
                  label: "Mover a los lados (%)",
                  type: "number",
                  min: -50,
                  max: 50,
                  admin: { description: "Negativo = a la izquierda" },
                },
                {
                  name: "y",
                  label: "Mover arriba o abajo (%)",
                  type: "number",
                  min: -50,
                  max: 50,
                  admin: { description: "Negativo = hacia arriba" },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
