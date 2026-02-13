const { fetchCatalogProducts } = require('../utils/catalog');
const { slugify } = require('../utils/helpers');

exports.getCategories = async (_req, res) => {
  try {
    const { products } = await fetchCatalogProducts({ includeArchived: false });
    const map = new Map();
    for (const product of products) {
      const name = product.category || 'General';
      const key = slugify(name);
      const current = map.get(key) || { name, slug: key, count: 0 };
      current.count += 1;
      map.set(key, current);
    }
    const data = Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getCategoryProducts = async (req, res) => {
  try {
    const target = slugify(req.params.slug);
    const { products } = await fetchCatalogProducts({ includeArchived: false });
    const data = products.filter((product) => slugify(product.category) === target);
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
