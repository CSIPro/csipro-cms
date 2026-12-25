import { revalidateFrontendCache } from "@/hooks/cache-revalidation";
import type { Miembro } from "@/payload-types";
import { CollectionConfig, DateField } from "payload";
import { sincronizarCargo, validarTrayectoria } from "./trayectoria";

const selector_de_mes: DateField["admin"]["date"] = {
  minDate: new Date(2014, 0, 1),
  pickerAppearance: "monthOnly",
  displayFormat: "MMMM yyyy",
};

export const Miembros: CollectionConfig = {
  slug: "miembros",
  labels: {
    singular: "Miembro",
    plural: "Miembros",
  },
  admin: {
    useAsTitle: "short_name",
    defaultColumns: ["short_name", "slug", "email", "cargo"],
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
      name: "nombres",
      label: "Nombres",
      type: "text",
      required: true,
    },
    {
      name: "apellidos",
      label: "Apellidos",
      type: "text",
      required: true,
    },
    {
      name: "short_name",
      label: "Nombre corto",
      type: "text",
      admin: {
        description:
          "Nombre corto o apodo que se utilizará en lugar del nombre completo en ciertas secciones del sitio web.",
      },
      required: true,
    },
    {
      name: "subtitle",
      label: "Subtítulo",
      type: "text",
      admin: {
        description:
          "Un breve texto que aparecerá debajo del nombre del miembro. Puede ser el puesto preferido o una frase corta.",
      },
      required: true,
    },
    {
      name: "fecha_nacimiento",
      label: "Fecha de Nacimiento",
      type: "date",
    },
    {
      name: "email",
      label: "Email",
      type: "email",
      required: true,
      unique: true,
    },
    {
      name: "portfolio",
      label: "Portafolio",
      type: "text",
      unique: true,
      admin: {
        description: "Link a portafolio personal o página web.",
      },
      validate: (value) => {
        if (value) {
          try {
            new URL(value);
            return true;
          } catch {
            return "Por favor, ingresa una URL válida.";
          }
        }

        return true;
      },
    },
    {
      name: "resume",
      label: "Currículum",
      type: "upload",
      relationTo: "resumes",
      filterOptions: {
        mimeType: { contains: "pdf" },
      },
      admin: {
        description: "Sube el currículum vitae del miembro.",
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
          "El slug es una versión amigable del nombre, generalmente en minúsculas y sin espacios. Se utiliza en las URLs para identificar de manera única a un miembro. Ejemplo: juan-perez",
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
      name: "sobre_mi",
      label: "Sobre mí",
      type: "richText",
    },
    {
      name: "estado",
      label: "Estado",
      type: "select",
      options: [
        {
          label: "Activo",
          value: "activo",
        },
        {
          label: "Egresado",
          value: "egresado",
        },
        {
          label: "Inactivo",
          value: "inactivo",
        },
      ],
      defaultValue: "activo",
    },
    {
      name: "redes", // required
      type: "array", // required
      label: "Redes Sociales",
      labels: {
        singular: "Red Social",
        plural: "Redes Sociales",
      },
      fields: [
        {
          name: "red",
          label: "Red Social",
          relationTo: "redes_sociales",
          type: "relationship",
        },
        {
          name: "link",
          label: "Link a Red Social",
          type: "text",
        },
      ],
    },
    {
      name: "fecha_entrada",
      label: "Fecha de ingreso a CSI PRO",
      type: "date",
    },
    {
      name: "fecha_salida",
      label: "Fecha de salida a CSI PRO",
      type: "date",
    },
    {
      name: "foto",
      label: "Foto",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "fotos-secundarias",
      label: "Galería",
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
      name: "trayectoria",
      label: "Trayectoria",
      labels: {
        singular: "Periodo",
        plural: "Periodos",
      },
      type: "array",
      required: true,
      minRows: 1,
      admin: {
        description:
          "Cargos que ha tenido el miembro, uno por periodo. Los periodos no pueden traslaparse, pero uno puede empezar el mismo mes en que termina el anterior.",
      },
      validate: (_, { data }) => {
        const miembro = data as Partial<Miembro>;
        return validarTrayectoria(miembro.trayectoria, miembro);
      },
      fields: [
        {
          name: "cargo",
          label: "Cargo",
          relationTo: "cargos",
          type: "relationship",
          required: true,
        },
        {
          name: "fecha_inicio",
          label: "Inicio",
          type: "date",
          admin: {
            description:
              "Mes en que empezó en el cargo. Solo el periodo más antiguo puede quedar sin fecha de inicio, si no se sabe.",
            date: selector_de_mes,
          },
        },
        {
          name: "fecha_fin",
          label: "Fin",
          type: "date",
          admin: {
            description: "Mes en que dejó el cargo. Déjalo vacío si es su cargo actual.",
            date: selector_de_mes,
          },
        },
      ],
    },
    {
      name: "cargo",
      label: "Cargo",
      relationTo: "cargos",
      type: "relationship",
      required: true,
      // `sincronizarCargo` fills it from `trayectoria`, whose own validation
      // reports what is missing.
      validate: () => true as const,
      admin: {
        readOnly: true,
        description:
          "Se llena solo al guardar, con el cargo actual de la trayectoria o, si no hay uno actual, con el más reciente.",
      },
    },
    {
      name: "carrera",
      label: "Carrera",
      relationTo: "carreras",
      type: "relationship",
    },
    {
      name: "proyectos",
      type: "join",
      collection: "proyectos",
      on: "participantes.miembro",
    },
    {
      name: "eventos",
      type: "join",
      collection: "eventos",
      on: "participantes",
    },
    {
      name: "tecnologias",
      label: "Tecnologías preferidas",
      type: "relationship",
      relationTo: "tecnologias",
      hasMany: true,
    },
    {
      name: "intereses",
      label: "Intereses personales",
      labels: {
        singular: "Interés personal",
        plural: "Intereses personales",
      },
      type: "array",
      fields: [
        {
          name: "interes",
          label: "Interés",
          type: "text",
        },
      ],
    },
  ],
  hooks: {
    beforeValidate: [sincronizarCargo],
    afterRead: [
      async ({ doc, req }) => {
        if (!doc || !doc.id) return doc;
        const proyectosCollection = req.payload.collections["proyectos"];
        if (!proyectosCollection) return doc;
        const result = await req.payload.count({
          collection: "proyectos",
          depth: 0,
          where: {
            // Why, Payload?
            "participantes.miembro": {
              equals: doc.id,
            },
          },
        });
        if (typeof doc.proyectos === "object" && doc.proyectos !== null) {
          doc.proyectos.totalDocs = result.totalDocs;
        } else {
          doc.proyectos = { docs: [], hasNextPage: false, totalDocs: result.totalDocs };
        }

        const eventosCollection = req.payload.collections["eventos"];
        if (!eventosCollection) return doc;
        const eventosResult = await req.payload.count({
          collection: "eventos",
          depth: 0,
          where: {
            participantes: {
              contains: doc.id,
            },
          },
        });
        if (typeof doc.eventos === "object" && doc.eventos !== null) {
          doc.eventos.totalDocs = eventosResult.totalDocs;
        } else {
          doc.eventos = { docs: [], hasNextPage: false, totalDocs: eventosResult.totalDocs };
        }
        return doc;
      },
    ],
    afterChange: [revalidateFrontendCache],
  },
  endpoints: [
    {
      path: "/:id/events",
      method: "get",
      handler: async (req) => {
        const memberId = req.routeParams.id;
        const { limit, page } = req.query;

        const memberEvents = await req.payload.find({
          collection: "eventos",
          where: {
            participantes: {
              contains: memberId,
            },
          },
          sort: "-fecha_inicio",
          limit: limit ? Number(limit) : 10,
          page: page ? Number(page) : 1,
        });

        return Response.json(memberEvents);
      },
    },
    {
      path: "/:id/projects",
      method: "get",
      handler: async (req) => {
        const memberId = req.routeParams.id;
        const { limit, page } = req.query;

        const memberProjects = await req.payload.find({
          collection: "proyectos",
          where: {
            "participantes.miembro": {
              equals: +memberId,
            },
          },
          sort: "-fecha_inicio",
          limit: limit ? Number(limit) : 10,
          page: page ? Number(page) : 1,
        });

        return Response.json(memberProjects);
      },
    },
    {
      path: "/count",
      method: "get",
      handler: async (req) => {
        try {
          const activeMembers = await req.payload.count({
            collection: "miembros",
            where: {
              estado: {
                equals: "activo",
              },
            },
          });

          const graduatedMembers = await req.payload.count({
            collection: "miembros",
            where: {
              estado: {
                equals: "egresado",
              },
            },
          });

          const inactiveMembers = await req.payload.count({
            collection: "miembros",
            where: {
              estado: {
                equals: "inactivo",
              },
            },
          });

          return Response.json({
            active: activeMembers.totalDocs,
            graduated: graduatedMembers.totalDocs,
            inactive: inactiveMembers.totalDocs,
          });
        } catch (error) {
          console.error("Error al obtener el conteo de miembros:", error);

          return Response.json(
            { error: "Error al obtener el conteo de miembros." },
            { status: 500 },
          );
        }
      },
    },
  ],
};
