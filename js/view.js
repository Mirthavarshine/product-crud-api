// view.js — View Product modal (READ)
// Shows full product details including thumbnail.

import { getSingleProduct } from "./api.js";
import { mustGetEl, escapeHtml, showToast, openModal, closeModal } from "./utils.js";

/** Build the HTML for the product detail view inside the modal. */
function buildViewHtml(product) {
  const title       = escapeHtml(product.title ?? "");
  const description = escapeHtml(product.description ?? "");
  const category    = escapeHtml(product.category ?? "—");
  const brand       = escapeHtml(product.brand ?? "—");
  const rating      = typeof product.rating === "number" ? product.rating.toFixed(1) : "—";
  const price       = product.price ?? "—";
  const thumbnail   = product.thumbnail ? escapeHtml(product.thumbnail) : "";
  const stock       = product.stock ?? "—";

  return `
    ${thumbnail ? `<img class="view-product-img" src="${thumbnail}" alt="${title}" />` : ""}

    <div class="view-detail-grid">
      <div class="view-detail-item">
        <div class="view-detail-label">Price</div>
        <div class="view-detail-value view-price-big">$${price}</div>
      </div>

      <div class="view-detail-item">
        <div class="view-detail-label">Rating</div>
        <div class="view-detail-value" style="color:var(--orange)">⭐ ${rating}</div>
      </div>

      <div class="view-detail-item">
        <div class="view-detail-label">Category</div>
        <div class="view-detail-value">${category}</div>
      </div>

      <div class="view-detail-item">
        <div class="view-detail-label">Brand</div>
        <div class="view-detail-value">${brand}</div>
      </div>

      <div class="view-detail-item">
        <div class="view-detail-label">Stock</div>
        <div class="view-detail-value">${stock}</div>
      </div>

      <div class="view-detail-item">
        <div class="view-detail-label">ID</div>
        <div class="view-detail-value" style="font-family:var(--font-mono);color:var(--muted)">#${product.id}</div>
      </div>
    </div>

    <div class="view-description">
      <div class="view-detail-label" style="margin-bottom:6px">Description</div>
      ${description}
    </div>
  `;
}

/** Loading skeleton while fetching product */
const LOADING_HTML = `
  <div class="loading">
    <span class="spinner" aria-hidden="true"></span>
    <span>Loading product details…</span>
  </div>
`;

/** Error state */
const ERROR_HTML = `<p class="muted">Could not load product details.</p>`;

export async function openViewProductModal(id) {
  // Open modal immediately with a spinner
  openModal({
    title: `Product #${id}`,
    contentHtml: LOADING_HTML,
  });

  try {
    const product = await getSingleProduct(id);

    // Update modal title with product name
    const titleEl = document.querySelector("#modalRoot .modal-title");
    if (titleEl) titleEl.textContent = `${product.title}`;

    // Replace body with full details
    const body = document.querySelector("#modalRoot .modal-body");
    if (body) body.innerHTML = buildViewHtml(product);

  } catch (err) {
    console.error("openViewProductModal failed:", err);
    const body = document.querySelector("#modalRoot .modal-body");
    if (body) body.innerHTML = ERROR_HTML;
    showToast("error", "Could not load product details");
  }
}