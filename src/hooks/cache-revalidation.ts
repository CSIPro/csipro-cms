import {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionSlug,
  GlobalAfterChangeHook,
  GlobalSlug,
} from "payload";

const REVALIDATION_TOKEN = process.env.REVALIDATION_TOKEN || "";
const REVALIDATION_ENDPOINT = process.env.REVALIDATION_ENDPOINT || "";

interface Path {
  mainPath: string;
  itemPath: string;
  revalidateIndex?: boolean;
}

const frontendPaths: Partial<Record<CollectionSlug, Path>> = {
  miembros: { mainPath: "/nosotros", itemPath: "/miembros", revalidateIndex: true },
  eventos: { mainPath: "/eventos", itemPath: "/eventos", revalidateIndex: true },
  proyectos: { mainPath: "/proyectos", itemPath: "/proyectos", revalidateIndex: true },
  // Hitos have no page of their own: they show in the /nosotros timeline.
  hitos: { mainPath: "/nosotros", itemPath: "/nosotros" },
};

async function triggerRevalidation(pathsToRevalidate: string[], req: any) {
  if (!REVALIDATION_ENDPOINT || !REVALIDATION_TOKEN) {
    req.payload.logger.warn("Revalidation endpoint or token not set. Skipping cache revalidation.");
    return;
  }

  if (pathsToRevalidate.length === 0) return;

  try {
    const res = await fetch(REVALIDATION_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ paths: pathsToRevalidate, secret: REVALIDATION_TOKEN }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      req.payload.logger.error(
        `Failed to revalidate cache for paths '${pathsToRevalidate}'. Status: ${res.status}. Response: ${errorText}`,
      );
      return;
    }

    req.payload.logger.info(
      `Successfully triggered cache revalidation for paths: ${pathsToRevalidate.join(", ")}`,
    );
  } catch (error) {
    req.payload.logger.error(
      `Error during cache revalidation for path '${pathsToRevalidate}': ${(error as Error).message}`,
    );
  }
}

// Globals are single pages on the site, so each maps to one path.
const globalPaths: Partial<Record<GlobalSlug, string>> = {
  "equipo-creativo": "/creative-team",
};

export const revalidateFrontendGlobal: GlobalAfterChangeHook = async ({ global, req }) => {
  const path = globalPaths[global.slug as GlobalSlug];
  if (!path) {
    req.payload.logger.info(`No frontend path mapped for global '${global.slug}'. Skipping cache revalidation.`);
    return;
  }

  await triggerRevalidation([path], req);
};

export const revalidateFrontendCache: CollectionAfterChangeHook = async ({
  collection,
  data,
  req,
}) => {
  const collectionPaths = frontendPaths[collection.slug];

  if (!collectionPaths) {
    req.payload.logger.info(
      `No frontend path mapped for collection '${collection.slug}'. Skipping cache revalidation.`,
    );
    return;
  }

  const itemSlug = data?.slug;
  if (!itemSlug && collection.slug !== "hitos") {
    req.payload.logger.warn(`No item ID found in data for collection '${collection.slug}'..`);
  }

  const pathsToRevalidate = [
    collectionPaths.mainPath,
    ...(itemSlug ? [`${collectionPaths.itemPath}/${itemSlug}`] : []),
    ...(collectionPaths.revalidateIndex ? ["/"] : []),
    // A member's name, slug or photo can show on the creative team page.
    ...(collection.slug === "miembros" ? ["/creative-team"] : []),
  ];

  await triggerRevalidation(pathsToRevalidate, req);
};

// Deleting a document doesn't run afterChange, so the pages that listed it
// would keep it until their cache expires. Same paths as a change.
export const revalidateFrontendCacheOnDelete: CollectionAfterDeleteHook = async ({
  collection,
  doc,
  req,
}) => {
  const collectionPaths = frontendPaths[collection.slug];
  if (!collectionPaths) return;

  const itemSlug = doc?.slug;
  await triggerRevalidation(
    [
      collectionPaths.mainPath,
      ...(itemSlug ? [`${collectionPaths.itemPath}/${itemSlug}`] : []),
      ...(collectionPaths.revalidateIndex ? ["/"] : []),
      ...(collection.slug === "miembros" ? ["/creative-team"] : []),
    ],
    req,
  );
};

export const revalidateMediaRelationsCache: CollectionAfterChangeHook = async ({ doc, req }) => {
  const mediaId = (doc as any)?.id;
  if (!mediaId) return;

  const paths = new Set<string>();

  // Miembros: foto + galería
  // Field names from [src/collections/Miembros/index.ts](src/collections/Miembros/index.ts)
  const miembrosResult = await req.payload.find({
    collection: "miembros",
    where: {
      or: [{ foto: { equals: mediaId } }, { "fotos-secundarias.imagen": { equals: mediaId } }],
    },
    limit: 1000,
  });

  if (miembrosResult.docs.length > 0) {
    paths.add("/nosotros");
    // A card on the creative team page can use the member's profile photo.
    paths.add("/creative-team");
    for (const miembro of miembrosResult.docs) {
      paths.add(`/miembros/${miembro.slug}`);
    }
  }

  // Eventos: imagen_principal + imagenes_secundarias
  // Field names from [src/collections/Eventos/index.ts](src/collections/Eventos/index.ts)
  const eventosResult = await req.payload.find({
    collection: "eventos",
    where: {
      or: [
        { imagen_principal: { equals: mediaId } },
        { "imagenes_secundarias.imagen": { equals: mediaId } },
      ],
    },
    limit: 1000,
  });

  if (eventosResult.docs.length > 0) {
    paths.add("/eventos");
    for (const evento of eventosResult.docs) {
      paths.add(`/eventos/${evento.slug}`);
    }
  }

  // Proyectos: assumes same pattern as eventos (adjust field names if needed)
  const proyectosResult = await req.payload.find({
    collection: "proyectos",
    where: {
      or: [
        { imagen_principal: { equals: mediaId } },
        { "imagenes_secundarias.imagen": { equals: mediaId } },
      ],
    },
    limit: 1000,
  });

  // Hitos: imagen, shown in the /nosotros timeline.
  const hitosResult = await req.payload.find({
    collection: "hitos",
    where: { imagen: { equals: mediaId } },
    limit: 1,
  });

  if (hitosResult.docs.length > 0) {
    paths.add("/nosotros");
  }

  // Equipo creativo: carousel photos and each member's photo.
  const equipo = await req.payload.findGlobal({ slug: "equipo-creativo", depth: 0 });
  const usesMedia = (value: unknown) =>
    value === mediaId || (typeof value === "object" && (value as any)?.id === mediaId);
  if (
    equipo.fotos?.some((foto) => usesMedia(foto.imagen)) ||
    equipo.integrantes?.some((integrante) => usesMedia(integrante.foto))
  ) {
    paths.add("/creative-team");
  }

  if (proyectosResult.docs.length > 0) {
    paths.add("/proyectos");
    for (const proyecto of proyectosResult.docs) {
      paths.add(`/proyectos/${proyecto.slug}`);
    }
  }

  await triggerRevalidation([...paths], req);
};

// The site shows a cargo's name and whether it is leadership on the pages of
// the members who have or had it.
export const revalidateCargoMembersCache: CollectionAfterChangeHook = async ({
  doc,
  operation,
  req,
}) => {
  // No member can have a cargo that was just created.
  if (operation === "create") return;

  const { docs: miembros } = await req.payload.find({
    collection: "miembros",
    // `cargo` always comes from one of these periods.
    where: { "trayectoria.cargo": { equals: doc.id } },
    depth: 0,
    pagination: false,
    select: { slug: true },
    req,
  });
  if (miembros.length === 0) return;

  const { mainPath, itemPath } = frontendPaths.miembros;
  await triggerRevalidation(
    [mainPath, "/", "/creative-team", ...miembros.map(({ slug }) => `${itemPath}/${slug}`)],
    req,
  );
};
