/**
 * NJ STUDIO OS v6.5.2 — GTA VIDEO COMPONENTS CATALOG & REGISTRY
 * 126 Motion-Graphics Components for GTA, Gaming Countdowns, and High-Retention Videos
 * Source: kit/gta-components/ (HyperFrames + GSAP + Three.js)
 */

// Node-only lazy loader so @engine/primitives remains 100% browser/webpack safe in Remotion
function getNodeModules(): { fs: typeof import("fs"); path: typeof import("path") } | null {
  if (typeof window !== "undefined") return null;
  try {
    const req = new Function("return typeof require !== 'undefined' ? require : null")();
    if (!req) return null;
    return { fs: req("fs"), path: req("path") };
  } catch {
    return null;
  }
}

export interface GTAComponentMeta {
  slug: string;
  dir: string;
  name: string;
  group: "Lists" | "Comparison" | "Structure" | "Challenge" | "Everyday" | "Game UI" | string;
  job: string;
  variants: string[];
  three: boolean;
  aspects: ("9:16" | "16:9")[];
  category: "long-form" | "shorts-only";
  fullPath: string;
}

const GTA_ROOT = "./kit/gta-components";
const COMPONENTS_JSON_PATH = `${GTA_ROOT}/components.json`;

interface RawComponentsJson {
  components?: Array<{
    dir: string;
    name: string;
    group: string;
    job: string;
    variants: string[];
    three: boolean;
  }>;
  shorts?: Array<{
    dir: string;
    name: string;
    group: string;
    job: string;
    variants: string[];
    three: boolean;
  }>;
}

let cachedCatalog: Map<string, GTAComponentMeta> | null = null;

function loadCatalog(): Map<string, GTAComponentMeta> {
  if (cachedCatalog) return cachedCatalog;
  const catalog = new Map<string, GTAComponentMeta>();

  const node = getNodeModules();
  if (!node || !node.fs.existsSync(COMPONENTS_JSON_PATH)) {
    return catalog;
  }

  try {
    const raw: RawComponentsJson = JSON.parse(node.fs.readFileSync(COMPONENTS_JSON_PATH, "utf-8"));

    // 1. Long-form components (Dual 16:9 and 9:16)
    if (raw.components) {
      for (const c of raw.components) {
        const slug = node.path.basename(c.dir);
        catalog.set(slug, {
          slug,
          dir: c.dir,
          name: c.name,
          group: c.group,
          job: c.job,
          variants: c.variants || [],
          three: !!c.three,
          aspects: ["16:9", "9:16"],
          category: "long-form",
          fullPath: node.path.join(GTA_ROOT, c.dir),
        });
      }
    }

    // 2. Shorts-only components (9:16)
    if (raw.shorts) {
      for (const s of raw.shorts) {
        const slug = node.path.basename(s.dir);
        // If slug collision, prefix with shorts-
        const key = catalog.has(slug) ? `shorts-${slug}` : slug;
        catalog.set(key, {
          slug,
          dir: s.dir,
          name: s.name,
          group: s.group,
          job: s.job,
          variants: s.variants || [],
          three: !!s.three,
          aspects: ["9:16"],
          category: "shorts-only",
          fullPath: node.path.join(GTA_ROOT, s.dir),
        });
      }
    }
  } catch (err) {
    console.error("[gta_registry] Failed loading components.json:", err);
  }

  cachedCatalog = catalog;
  return catalog;
}

/**
 * Returns all 126 GTA components with complete metadata.
 */
export function getAllGTAComponents(): GTAComponentMeta[] {
  return Array.from(loadCatalog().values());
}

/**
 * Finds a component by exact slug or number (e.g., "08-wanted-level", "wanted-level", "35-list-number").
 */
export function getGTAComponent(slugOrNumber: string): GTAComponentMeta | undefined {
  const catalog = loadCatalog();
  if (catalog.has(slugOrNumber)) {
    return catalog.get(slugOrNumber);
  }

  const query = slugOrNumber.toLowerCase().replace(/^[0-9]+-/, "");
  for (const [key, comp] of catalog.entries()) {
    if (key.toLowerCase() === query || comp.slug.toLowerCase().endsWith(query) || comp.name.toLowerCase() === query) {
      return comp;
    }
  }
  return undefined;
}

/**
 * Filters components by group ("Lists", "Comparison", "Structure", "Challenge", "Everyday", "Game UI").
 */
export function getGTAComponentsByGroup(group: string): GTAComponentMeta[] {
  const g = group.toLowerCase();
  return getAllGTAComponents().filter((c) => c.group.toLowerCase() === g);
}

/**
 * Searches components by keyword matching in name, job, or variants.
 */
export function searchGTAComponents(keyword: string): GTAComponentMeta[] {
  const kw = keyword.toLowerCase();
  return getAllGTAComponents().filter(
    (c) =>
      c.name.toLowerCase().includes(kw) ||
      c.job.toLowerCase().includes(kw) ||
      c.slug.toLowerCase().includes(kw) ||
      c.variants.some((v) => v.toLowerCase().includes(kw))
  );
}

/**
 * Summary statistics of the GTA components library.
 */
export function getGTAComponentsStats() {
  const all = getAllGTAComponents();
  const groups: Record<string, number> = {};
  for (const c of all) {
    groups[c.group] = (groups[c.group] || 0) + 1;
  }
  return {
    totalComponents: all.length,
    groups,
    threeJsComponents: all.filter((c) => c.three).length,
    shortsOnlyComponents: all.filter((c) => c.category === "shorts-only").length,
    dualAspectComponents: all.filter((c) => c.category === "long-form").length,
  };
}
