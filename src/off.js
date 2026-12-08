/* Интеграция с Open Food Facts */
const FIELDS =
  'code,product_name,brands,nutriments,image_front_small_url,image_front_url,ingredients_text';

function timeout(ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  return { signal: ctl.signal, done: () => clearTimeout(t) };
}

function normalize(p, code) {
  const n = p.nutriments || {};
  const kcal = n['energy-kcal_100g'] ?? (n.energy_100g ? n.energy_100g / 4.184 : 0);
  return {
    id: 'off_' + (code || p.code || Math.random()),
    name: p.product_name || 'Продукт',
    brand: p.brands || '',
    kcal: Math.round(kcal || 0),
    p: Math.round((n.proteins_100g || 0) * 10) / 10,
    f: Math.round((n.fat_100g || 0) * 10) / 10,
    c: Math.round((n.carbohydrates_100g || 0) * 10) / 10,
    img: p.image_front_small_url || p.image_front_url || '',
    cat: 'off',
    info: p.ingredients_text || '',
  };
}

export async function productByBarcode(code) {
  const t = timeout(10000);
  try {
    const res = await fetch(
      'https://world.openfoodfacts.org/api/v2/product/' +
        encodeURIComponent(code) +
        '.json?fields=' + FIELDS,
      { signal: t.signal }
    );
    const j = await res.json();
    if (j.status === 1 && j.product) return normalize(j.product, code);
    return null;
  } finally {
    t.done();
  }
}

export async function searchProducts(q) {
  const t = timeout(8000);
  try {
    const res = await fetch(
      'https://world.openfoodfacts.org/cgi/search.pl?search_terms=' +
        encodeURIComponent(q) +
        '&search_simple=1&action=process&json=1&page_size=10&fields=' + FIELDS,
      { signal: t.signal }
    );
    const j = await res.json();
    return (j.products || [])
      .map((p) => normalize(p, p.code))
      .filter((p) => p.kcal > 0 || p.p > 0 || p.c > 0)
      .slice(0, 8);
  } catch (e) {
    return null; // нет сети
  } finally {
    t.done();
  }
}
