import { pool } from "./db.js";

// Convierte las filas de MySQL al formato que usa la web (camelCase y anidado):
// producto -> optionGroups -> options
function armarProductos(productos, grupos, opciones) {
  const opcionesPorGrupo = new Map();
  for (const o of opciones) {
    if (!opcionesPorGrupo.has(o.group_id)) opcionesPorGrupo.set(o.group_id, []);
    opcionesPorGrupo.get(o.group_id).push({
      id: o.id,
      name: o.name,
      priceAddon: o.price_addon,
    });
  }

  const gruposPorProducto = new Map();
  for (const g of grupos) {
    if (!gruposPorProducto.has(g.product_id)) gruposPorProducto.set(g.product_id, []);
    gruposPorProducto.get(g.product_id).push({
      id: g.id,
      name: g.name,
      isRequired: Boolean(g.is_required),
      minSelect: g.min_select,
      maxSelect: g.max_select,
      options: opcionesPorGrupo.get(g.id) ?? [],
    });
  }

  return productos.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description ?? "",
    category: p.category,
    basePrice: p.base_price,
    compareAtPrice: p.compare_at_price ?? undefined,
    imageUrl: p.image_url ?? "",
    isFeatured: Boolean(p.is_featured),
    optionGroups: gruposPorProducto.get(p.id) ?? [],
  }));
}

// Lista de productos disponibles, ordenados como en la carta.
export async function listarProductos() {
  const [productos] = await pool.query(
    "SELECT * FROM products WHERE is_available = 1 ORDER BY sort_order, created_at"
  );
  if (productos.length === 0) return [];

  const ids = productos.map((p) => p.id);
  const [grupos] = await pool.query(
    "SELECT * FROM option_groups WHERE product_id IN (?) ORDER BY sort_order",
    [ids]
  );
  const [opciones] = grupos.length
    ? await pool.query(
        "SELECT * FROM options WHERE group_id IN (?) ORDER BY sort_order",
        [grupos.map((g) => g.id)]
      )
    : [[]];

  return armarProductos(productos, grupos, opciones);
}

// Un producto por su id o por su slug (por ejemplo "combo-big-bite").
export async function buscarProducto(idOSlug) {
  const [productos] = await pool.query(
    "SELECT * FROM products WHERE (id = ? OR slug = ?) AND is_available = 1 LIMIT 1",
    [idOSlug, idOSlug]
  );
  if (productos.length === 0) return null;

  const [grupos] = await pool.query(
    "SELECT * FROM option_groups WHERE product_id = ? ORDER BY sort_order",
    [productos[0].id]
  );
  const [opciones] = grupos.length
    ? await pool.query(
        "SELECT * FROM options WHERE group_id IN (?) ORDER BY sort_order",
        [grupos.map((g) => g.id)]
      )
    : [[]];

  return armarProductos(productos, grupos, opciones)[0];
}