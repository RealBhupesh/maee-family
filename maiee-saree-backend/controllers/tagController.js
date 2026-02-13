const { fetchCatalogProducts, collectTags } = require('../utils/catalog');
const { readStore, updateStore } = require('../utils/runtimeStore');
const { slugify, normalizeTagName, parseTagInput } = require('../utils/helpers');

exports.getAllTags = async (_req, res) => {
  try {
    const { products, store } = await fetchCatalogProducts({ includeArchived: false });
    const tags = collectTags(products, store);
    return res.status(200).json({ success: true, count: tags.length, data: tags });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getAllTagsForAdmin = async (req, res) => {
  try {
    const search = String(req.query.search || '').trim().toLowerCase();
    const { products, store } = await fetchCatalogProducts({ includeArchived: true });
    const tags = collectTags(products, store).filter((tag) => {
      if (!search) return true;
      return `${tag.name} ${tag.slug}`.toLowerCase().includes(search);
    });
    return res.status(200).json({ success: true, count: tags.length, data: tags });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.getProductsByTag = async (req, res) => {
  try {
    const { slug } = req.params;
    const target = slugify(slug);
    const { products } = await fetchCatalogProducts({ includeArchived: false });
    const data = products.filter((product) => (product.tags || []).some((tag) => tag.slug === target));
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.createTag = async (req, res) => {
  try {
    const incoming = normalizeTagName(req.body.name || '');
    if (!incoming) {
      return res.status(400).json({ success: false, error: 'name is required' });
    }

    const newTag = { name: incoming, slug: slugify(incoming) };
    updateStore((store) => {
      if (!Array.isArray(store.tags)) store.tags = [];
      const exists = store.tags.some((tag) => tag.slug === newTag.slug);
      if (!exists) {
        store.tags.push(newTag);
      }
    });

    return res.status(201).json({ success: true, data: newTag });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteTag = async (req, res) => {
  try {
    const tagId = slugify(req.params.id);
    const store = readStore();

    const isInUse = Object.values(store.productTags || {}).some((tags) =>
      parseTagInput(tags).some((tag) => slugify(tag) === tagId),
    );

    if (isInUse) {
      return res.status(400).json({
        success: false,
        error: 'Tag is currently assigned to products. Remove tag assignments first.',
      });
    }

    updateStore((runtime) => {
      runtime.tags = (runtime.tags || []).filter((tag) => tag.slug !== tagId);
    });

    return res.status(200).json({ success: true, message: 'Tag removed' });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
};
