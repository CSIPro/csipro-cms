import { CollectionConfig } from "payload";
import { insertFechas } from "./hooks/insertFechas";
import { revalidateFrontendCache } from "@/hooks/cache-revalidation";

const fecha_minima = new Date(2014, 0, 1);

export const Eventos: CollectionConfig = {
  slug: "eventos",
  labels: {
    singular: "Evento",
    plural: "Eventos",
  },
  admin: {
    useAsTitle: "titulo",
    defaultColumns: ["titulo", "tipo", "fecha_inicio", "lugar", "cupos"],
  },
  hooks: {
    beforeChange: [insertFechas],
    afterChange: [revalidateFrontendCache],
  },
  access: {
    create: () => true,
    read: () => true,
    delete: () => true,
    update: () => true,
  },
  defaultSort: "-fecha_fin",
  fields: [
    //En el futuro puede ser una relación con la colección de categorias/tipo de evento
    {
      name: "tipo",
      label: "Tipo",
      type: "text",
      maxLength: 40,
      admin: {
        description: "Máximo 40 caracteres. Se muestra en una etiqueta pequeña de la tarjeta.",
      },
    },
    {
      name: "titulo",
      label: "Título",
      type: "text",
      maxLength: 150,
      required: true,
      admin: {
        description: "Máximo 150 caracteres.",
      },
    },
    {
      name: "slug",
      label: "Slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: {
        description:
          "El slug es una versión amigable del nombre, generalmente en minúsculas y sin espacios. Se utiliza en las URLs para identificar de manera única a un evento. Ejemplo: csipro-kickoff-2024",
      },
      validate: (value) => {
        if (!value) {
          return "El slug es obligatorio.";
        }

        const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
        if (!slugRegex.test(value)) {
          return "El slug solo puede contener letras minúsculas, números y guiones.";
        }

        return true;
      },
    },
    {
      name: "enable_multi_dates",
      type: "checkbox", // required
      label: "Presioname para habilitar multiples fechas y horas",
      defaultValue: false,
    },
    {
      name: "fecha_unica",
      label: "Fecha del evento",
      type: "date",
      required: true,
      admin: {
        condition: (data) => {
          return !data.enable_multi_dates;
        },
        description: "Fecha en que sucede el evento.",
        date: {
          minDate: fecha_minima,
          pickerAppearance: "dayAndTime",
          timeFormat: "HH:mm",
        },
      },
    },

    {
      name: "fecha_inicio",
      label: "Fecha de inicio",
      type: "date",
      required: true,

      admin: {
        disabled: true,
        description:
          "Fecha en que inicia el evento. Deberá de ser la misma que la primera fecha de la lista de fechas y horas.",
        date: {
          pickerAppearance: "dayAndTime",
          minDate: fecha_minima,
          timeFormat: "HH:mm",
        },
      },
    },
    {
      name: "fechas_horas",
      label: "Fechas y Horas",
      type: "array",
      required: true,
      labels: {
        singular: "Fecha y Hora",
        plural: "Fechas y Horas",
      },
      admin: {
        condition: (data) => {
          return data.enable_multi_dates;
        },
        description:
          "Lista de fechas y horas en las que se llevará a cabo el evento. Instroducir una unica fecha si el evento no durá más de un día.",
      },
      fields: [
        {
          name: "fecha_hora",
          label: "Fecha y Hora",
          type: "date",
          admin: {
            date: {
              pickerAppearance: "dayAndTime",
              minDate: fecha_minima,
              timeFormat: "HH:mm",
            },
          },
        },
      ],
    },
    {
      name: "fecha_fin",
      label: "Fecha fin",
      required: true,
      type: "date",
      admin: {
        disabled: true,
        description:
          "Ultima fecha de un evento que dura varios días. Deberá de ser la misma que la ultima fecha de la lista de fechas y horas. Si el evento dura un solo día, deberá de ser la misma que la fecha de inicio.",
        date: {
          pickerAppearance: "dayAndTime",
          minDate: fecha_minima,
          timeFormat: "HH:mm",
        },
      },
    },
    {
      name: "lugar",
      label: "Lugar",
      type: "text",
      maxLength: 150,
      required: true,
      admin: {
        description: "Máximo 150 caracteres.",
      },
    },
    {
      name: "duracion",
      label: "Duración (en horas)",
      type: "number",
      min: 0,
      required: true,
    },
    {
      name: "participantes",
      label: "Participantes",
      relationTo: "miembros",
      type: "relationship",
      hasMany: true,
      required: true,
    },
    {
      name: "cupos",
      label: "Número de lugares disponibles",
      type: "number",
      required: true,
      min: 0,
    },
    {
      name: "imagen_principal",
      label: "Imagen Principal",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "imagenes_secundarias",
      label: "Imagenes Secundarias",
      type: "array",
      fields: [
        {
          name: "imagen",
          label: "Imagen",
          type: "upload",
          relationTo: "media",
        },
      ],
    },
    {
      name: "descripcion",
      label: "Descripción",
      type: "richText",
    },
    {
      name: "asistentes",
      label: "Asistentes",
      type: "array",
      fields: [
        {
          name: "nombre",
          label: "Nombre(s)",
          type: "text",
          required: true,
        },
        {
          name: "apellido",
          label: "Apellido(s)",
          type: "text",
          required: true,
        },
        {
          name: "email",
          label: "Email",
          type: "email",
          required: true,
        },
        {
          name: "expediente",
          label: "Expediente",
          type: "text",
        },
      ],
    },
    {
      name: "requisitos",
      label: "Requisitos",
      type: "array",
      fields: [
        {
          name: "text",
          label: "Requisito",
          type: "text",
          required: true,
        },
        {
          name: "link",
          label: "Link",
          type: "text",
          admin: {
            description:
              "Link opcional relacionado al requisito. Puede ser un link de descarga o a una página de documentación.",
          },
          required: false,
          validate: (value: string | null | undefined) => {
            if (value) {
              try {
                new URL(value);
                return true;
              } catch {
                return "Por favor ingresa una URL válida.";
              }
            }

            return true;
          },
        },
      ],
    },
    {
      name: "publicaciones",
      label: "Publicaciones",
      type: "array",
      fields: [
        {
          name: "titulo_publicacion",
          label: "Título de la publicación",
          type: "text",
          required: true,
        },
        {
          name: "red_social",
          label: "Red Social",
          type: "relationship",
          relationTo: "redes_sociales",
          required: true,
        },
        {
          name: "link",
          label: "Link a publicación",
          type: "text",
          required: true,
        },
      ],
    },
  ],
};
