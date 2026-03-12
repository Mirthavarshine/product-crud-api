// app.js — Main controller.
// Owns: products[] array, pagination state, table rendering, search, event wiring.

import { getAllProducts, searchProducts } from "./api.js";
import { openAddProductModal, openEditProductModal } from "./edit.js";
import { confirmDeleteProduct } from "./delete.js";
import{openViewProductModal} from "./view.js"
import { mustGetEl, escapeHtml, setStatus, showToast } from "./utils.js";

// ─── State ────────────────────────────────────────────────────────────────────

let products = [];     // Full list (source of truth)
let currentPage = 1;
const PAGE_SIZE = 10;

// ─── Pagination helpers ───────────────────────────────────────────────────────

const totalPages =() => {
  return Math.max(1, Math.ceil(products.length / PAGE_SIZE));
}

/** Return the slice of products for the current page. */
function pageProducts() {
  const start = (currentPage - 1) * PAGE_SIZE;
  return products.slice(start, start + PAGE_SIZE);
}

/** Render pagination controls and info text. */
function renderPagination() {
  const total = totalPages();
  const start = products.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const end   = Math.min(currentPage * PAGE_SIZE, products.length);

  // Info text e.g. "Showing 1–10 of 100"
  mustGetEl("paginationInfo").textContent =
    products.length === 0
      ? ""
      : `Showing ${start}–${end} of ${products.length}`;

  // Page buttons
  const controls = mustGetEl("paginationControls");
  controls.innerHTML = "";

  if (total <= 1) return; // No pagination needed for 1 page

  // Prev button
  const prevBtn = makePaginationBtn("←", currentPage === 1, () => {
    if (currentPage > 1) { currentPage--; renderTablePage(); }
  });
  controls.appendChild(prevBtn);

  // Page number buttons — show smart window
  const pages = getPageWindow(currentPage, total);
  pages.forEach((p) => {
    if (p === "...") {
      const dots = document.createElement("span");
      dots.textContent = "…";
      dots.style.cssText = "padding:0 6px;color:var(--muted);display:grid;place-items:center;";
      controls.appendChild(dots);
    } else {
      const btn = makePaginationBtn(String(p), false, () => {
        currentPage = p;
        renderTablePage();
      });
      if (p === currentPage) btn.classList.add("active");
      controls.appendChild(btn);
    }
  });

  // Next button
  const nextBtn = makePaginationBtn("→", currentPage === total, () => {
    if (currentPage < total) { currentPage++; renderTablePage(); }
  });
  controls.appendChild(nextBtn);
}

/** Build a page number window like: 1 2 3 … 10 or 1 … 4 5 6 … 10 */
function getPageWindow(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = [];
  if (current <= 4) {
    pages.push(1, 2, 3, 4, 5, "...", total);
  } else if (current >= total - 3) {
    pages.push(1, "...", total-4, total-3, total-2, total-1, total);
  } else {
    pages.push(1, "...", current-1, current, current+1, "...", total);
  }
  return pages;
}

function makePaginationBtn(label, disabled, onClick) {
  const btn = document.createElement("button");
  btn.className = "page-btn";
  btn.textContent = label;
  btn.disabled = disabled;
  btn.addEventListener("click", onClick);
  return btn;
}

// ─── Table rendering ──────────────────────────────────────────────────────────

/** Render the current page of products into the table. */
export function renderTablePage(newProductId = null) {
  const tbody = mustGetEl("productsTbody");
  const list  = pageProducts();

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="muted" style="padding:24px 16px">No products found.</td></tr>`;
    renderPagination();
    return;
  }

  // Global index = position across all pages
  const globalOffset = (currentPage - 1) * PAGE_SIZE;

  tbody.innerHTML = list.map((product, localIdx) => {
    const globalIndex = globalOffset + localIdx + 1;
    const rating = typeof product.rating === "number" ? product.rating.toFixed(1) : "—";
    const isNew  = product.id === newProductId;

    return `
      <tr class="${isNew ? "new-product-row" : ""}">
        <td>${globalIndex}</td>
        <td>${escapeHtml(product.title)}</td>
        <td class="price-cell">$${product.price}</td>
        <td><span class="badge">${escapeHtml(product.category ?? "—")}</span></td>
        <td style="color:var(--text-2)">${escapeHtml(product.brand ?? "—")}</td>
        <td style="color:var(--orange)">${rating}</td>
        <td>
          <div class="row-actions">
            <button data-id="${product.id}" class="btn btn-view view-btn" type="button">View</button>
            <button data-id="${product.id}" class="btn btn-edit edit-btn" type="button">Edit</button>
            <button data-id="${product.id}" data-title="${escapeHtml(product.title)}" class="btn btn-delete delete-btn" type="button">Delete</button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  renderPagination();
}

function showLoading() {
  mustGetEl("productsTbody").innerHTML = `
    <tr>
      <td colspan="7">
        <div class="loading">
          <span class="spinner" aria-hidden="true"></span>
          <span>Loading products…</span>
        </div>
      </td>
    </tr>
  `;
}

// ─── Data loading ─────────────────────────────────────────────────────────────

async function loadProducts() {
  try {
    setStatus("Loading…");
    showLoading();

    const result = await getAllProducts();
    products = result.products ?? [];
    currentPage = 1;

    renderTablePage();
    setStatus(`${products.length} products loaded.`);
  } catch (err) {
    console.error("loadProducts failed:", err);
    setStatus(`Error: ${err.message}`);
    showToast("error", err.message);
    mustGetEl("productsTbody").innerHTML = `<tr><td colspan="7" class="muted">Failed to load products.</td></tr>`;
  }
}

// ─── Search ───────────────────────────────────────────────────────────────────

function debounce(fn, ms = 400) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

async function runSearch(query) {
  const q = String(query ?? "").trim();

  if (!q) {
    await loadProducts();
    return;
  }

  try {
    setStatus("Searching…");
    showLoading();

    const result = await searchProducts(q);
    products = result.products ?? [];
    currentPage = 1;

    renderTablePage();
    setStatus(`${products.length} result${products.length !== 1 ? "s" : ""} found.`);
  } catch (err) {
    console.error("Search failed:", err);
    setStatus(`Error: ${err.message}`);
    showToast("error", err.message);
  }
}

// ─── Table click events (View / Edit / Delete) ────────────────────────────────

function bindTableEvents() {
  const tbody = mustGetEl("productsTbody");

  tbody.addEventListener("click", async (e) => {
    const viewBtn   = e.target.closest(".view-btn");
    const editBtn   = e.target.closest(".edit-btn");
    const deleteBtn = e.target.closest(".delete-btn");
    const btn       = viewBtn || editBtn || deleteBtn;
    if (!btn) return;

    const id = Number(btn.dataset.id);
    if (!id) { showToast("error", "Invalid product id"); return; }

    // ── VIEW
    if (viewBtn) {
      await openViewProductModal(id);
      return;
    }

    // ── EDIT
    if (editBtn) {
      await openEditProductModal(id, {
        onUpdated: (updatedProduct) => {
          const idx = products.findIndex((p) => p.id === updatedProduct.id);
          if (idx !== -1) {
            products[idx] = { ...products[idx], ...updatedProduct };
            renderTablePage();
          }
        },
      });
      return;
    }

    // ── DELETE
    if (deleteBtn) {
      const title = deleteBtn.dataset.title || "";
      await confirmDeleteProduct(id, title, {
        onDeleted: (deletedId) => {
          products = products.filter((p) => p.id !== deletedId);
          // Adjust page if we deleted the last item on a page
          if (currentPage > totalPages()) currentPage = totalPages();
          renderTablePage();
          setStatus(`${products.length} products.`);
        },
      });
    }
  });
}

// ─── Header "Add Product" button ──────────────────────────────────────────────

function bindHeaderActions() {
  mustGetEl("addProductBtn").addEventListener("click", () => {
    openAddProductModal({
      onDone: (createdProduct) => {
        // New product goes to the FRONT of the list (index 1)
        products.unshift(createdProduct);
        currentPage = 1; // Jump back to page 1 to see it
        renderTablePage(createdProduct.id); // Pass id to highlight the row
        setStatus(`${products.length} products.`);
      },
    });
  });
}

// ─── Search input ─────────────────────────────────────────────────────────────

function bindSearch() {
  const input = mustGetEl("searchInput");
  const debouncedSearch = debounce((value) => runSearch(value), 500);
  input.addEventListener("input", (e) => debouncedSearch(e.target.value));
}

// ─── Boot ─────────────────────────────────────────────────────────────────────

document.addEventListener("DOMContentLoaded", () => {
  bindHeaderActions();
  bindSearch();
  bindTableEvents();
  loadProducts();
});