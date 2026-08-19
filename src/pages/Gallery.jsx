import { useMemo, useState } from "react";
import "./Gallery.css";

// Fallback data shown only if no CMS entries exist yet (e.g. fresh install,
// or /admin hasn't been used to add anything). Safe to edit or remove once
// you have real content in src/content/gallery.
const SAMPLE_GALLERY_ITEMS = [
  {
    title: "Sample BMS Integration",
    category: "BMS Systems",
    image: "/uploads/placeholder.jpg",
    description: "This is placeholder content. Add real projects via /admin.",
    featured: false,
    order: 1,
  },
  {
    title: "Sample CCTV Deployment",
    category: "CCTV & Security",
    image: "/uploads/placeholder.jpg",
    description: "This is placeholder content. Add real projects via /admin.",
    featured: false,
    order: 2,
  },
];

// Vite-native: eagerly loads every JSON file Decap CMS writes into
// src/content/gallery/*.json at build time. No manual imports needed —
// adding a new item in /admin and pushing to git makes it appear here
// automatically on the next deploy.
const modules = import.meta.glob("/src/content/gallery/*.json", {
  eager: true,
});

function loadGalleryItems() {
  const items = Object.values(modules).map((mod) => mod.default ?? mod);
  if (items.length === 0) {
    return SAMPLE_GALLERY_ITEMS;
  }
  // Lower "order" shows first; items without an order sink to the bottom.
  return [...items].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

const CATEGORY_ALL = "All";

export default function Gallery() {
  const allItems = useMemo(loadGalleryItems, []);
  const categories = useMemo(() => {
    const unique = new Set(allItems.map((item) => item.category).filter(Boolean));
    return [CATEGORY_ALL, ...unique];
  }, [allItems]);
  const [activeCategory, setActiveCategory] = useState(CATEGORY_ALL);

  const visibleItems =
    activeCategory === CATEGORY_ALL
      ? allItems
      : allItems.filter((item) => item.category === activeCategory);

  return (
    <section className="gallery">
      {categories.length > 1 && (
        <div className="gallery-filters">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                category === activeCategory
                  ? "gallery-filter gallery-filter-active"
                  : "gallery-filter"
              }
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      <div className="gallery-grid">
        {visibleItems.map((item, index) => (
          <article className="gallery-card" key={`${item.title}-${index}`}>
            <div className="gallery-card-image-wrap">
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
              {item.featured && <span className="gallery-badge">Featured</span>}
            </div>
            <div className="gallery-card-body">
              <h3>{item.title}</h3>
              {item.category && <p className="gallery-card-category">{item.category}</p>}
              {item.description && <p className="gallery-card-desc">{item.description}</p>}
            </div>
          </article>
        ))}
      </div>

      {visibleItems.length === 0 && (
        <p className="gallery-empty">No projects in this category yet.</p>
      )}
    </section>
  );
}
