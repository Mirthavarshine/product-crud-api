// edit.js — Add Product modal + Edit Product modal
// Handles form rendering, validation, and API calls for CREATE and UPDATE.

import { addProduct, getSingleProduct, updateProduct } from "./api.js";
import { closeModal, openModal, showToast } from "./utils.js";

// ─── Shared validation ────────────────────────────────────────────────────────

/**
 * Validate the 4 product fields.
 * Returns an object with field-level error messages (empty = valid).
 */
function validateProductFields({ title, description, price, category }) {
  const errors = {};

  if (!title)
    errors.title = "Title is required.";
  else if (title.length < 2)
    errors.title = "Title must be at least 2 characters.";

  if (!description)
    errors.description = "Description is required.";
  else if (description.length < 10)
    errors.description = "Description must be at least 10 characters.";

  if (price === "" || price === null || isNaN(Number(price)))
    errors.price = "Price is required.";
  else if (Number(price) <= 0)
    errors.price = "Price must be a positive number.";

  if (!category)
    errors.category = "Category is required.";

  return errors;
}

/** Show or clear a field-level error message. */
function setFieldError(id, message) {
  const el = document.getElementById(id);
  if (el) el.textContent = message || "";
}

// ─── ADD PRODUCT ──────────────────────────────────────────────────────────────

function addFormHtml() {
  return `
    <form id="addProductForm" class="form-grid" novalidate>
      <div id="addFormError" class="form-error" style="display:none;"></div>

      <label class="field">
        <span class="field-label">Title</span>
        <input id="ap_title" class="input" type="text" placeholder="e.g. Wireless Headphones" />
        <div class="field-error" id="ap_title_error"></div>
      </label>

      <label class="field">
        <span class="field-label">Description</span>
        <textarea id="ap_description" class="input" rows="3" placeholder="Describe the product…"></textarea>
        <div class="field-error" id="ap_description_error"></div>
      </label>

      <div class="form-row">
        <label class="field">
          <span class="field-label">Price ($)</span>
          <input id="ap_price" class="input" type="number" step="0.01" min="0.01" placeholder="0.00" />
          <div class="field-error" id="ap_price_error"></div>
        </label>

        <label class="field">
          <span class="field-label">Category</span>
          <input id="ap_category" class="input" type="text" placeholder="e.g. electronics" />
          <div class="field-error" id="ap_category_error"></div>
        </label>
      </div>

      <div class="row-actions" style="margin-top:4px">
        <button class="btn btn-primary" id="ap_saveBtn" type="submit">Save Product</button>
        <button class="btn btn-ghost" type="button" id="ap_cancelBtn">Cancel</button>
      </div>
    </form>
  `;
}

function wireAddForm({ onSuccess } = {}) {
  const form      = document.getElementById("addProductForm");
  const saveBtn   = document.getElementById("ap_saveBtn");
  const cancelBtn = document.getElementById("ap_cancelBtn");
  const formError = document.getElementById("addFormError");
  if (!form || !saveBtn || !cancelBtn) return;

  cancelBtn.addEventListener("click", () => closeModal());

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Clear previous errors
    formError.style.display = "none";
    ["ap_title_error", "ap_description_error", "ap_price_error", "ap_category_error"]
      .forEach((id) => setFieldError(id, ""));

    const title       = document.getElementById("ap_title").value.trim();
    const description = document.getElementById("ap_description").value.trim();
    const priceRaw    = document.getElementById("ap_price").value;
    const category    = document.getElementById("ap_category").value.trim();

    const errors = validateProductFields({ title, description, price: priceRaw, category });

    if (Object.keys(errors).length > 0) {
      if (errors.title)       setFieldError("ap_title_error", errors.title);
      if (errors.description) setFieldError("ap_description_error", errors.description);
      if (errors.price)       setFieldError("ap_price_error", errors.price);
      if (errors.category)    setFieldError("ap_category_error", errors.category);
      return;
    }

    try {
      saveBtn.disabled = true;
      saveBtn.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span> Saving…`;

      const created = await addProduct({
        title,
        description,
        price: Number(priceRaw),
        category,
      });

      onSuccess?.(created);
      closeModal();
      showToast("success", "Product added!");
    } catch (err) {
      console.error("addProduct failed:", err);
      formError.textContent = err.message || "Could not add product.";
      formError.style.display = "block";
      showToast("error", err.message || "Something went wrong");
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Save Product";
    }
  });
}

export function openAddProductModal({ onDone } = {}) {
  openModal({ title: "Add Product", contentHtml: addFormHtml() });
  wireAddForm({ onSuccess: onDone });
}

// ─── EDIT PRODUCT ─────────────────────────────────────────────────────────────

function editFormHtml(product = {}) {
  const p = product ?? {};
  return `
    <form id="editProductForm" class="form-grid" novalidate>
      <input type="hidden" id="pm_id" value="${p.id ?? ""}" />
      <div id="editFormError" class="form-error" style="display:none;"></div>

      <label class="field">
        <span class="field-label">Title</span>
        <input id="pm_title" class="input" type="text" value="${p.title ?? ""}" />
        <div class="field-error" id="pm_title_error"></div>
      </label>

      <label class="field">
        <span class="field-label">Description</span>
        <textarea id="pm_description" class="input" rows="3">${p.description ?? ""}</textarea>
        <div class="field-error" id="pm_description_error"></div>
      </label>

      <div class="form-row">
        <label class="field">
          <span class="field-label">Price ($)</span>
          <input id="pm_price" class="input" type="number" step="0.01" value="${p.price ?? ""}" />
          <div class="field-error" id="pm_price_error"></div>
        </label>

        <label class="field">
          <span class="field-label">Category</span>
          <input id="pm_category" class="input" type="text" value="${p.category ?? ""}" />
          <div class="field-error" id="pm_category_error"></div>
        </label>
      </div>

      <div class="row-actions" style="margin-top:4px">
        <button class="btn btn-edit" id="pm_updateBtn" type="submit">Update Product</button>
        <button class="btn btn-ghost" type="button" id="pm_cancelBtn">Cancel</button>
      </div>
    </form>
  `;
}

function wireEditForm({ onUpdated } = {}) {
  const form      = document.getElementById("editProductForm");
  const updateBtn = document.getElementById("pm_updateBtn");
  const cancelBtn = document.getElementById("pm_cancelBtn");
  const formError = document.getElementById("editFormError");
  if (!form || !updateBtn || !cancelBtn) return;

  cancelBtn.addEventListener("click", () => closeModal());

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    formError.style.display = "none";
    ["pm_title_error", "pm_description_error", "pm_price_error", "pm_category_error"]
      .forEach((id) => setFieldError(id, ""));

    const id          = Number(form.querySelector("#pm_id").value) || null;
    const title       = form.querySelector("#pm_title").value.trim();
    const description = form.querySelector("#pm_description").value.trim();
    const priceRaw    = form.querySelector("#pm_price").value;
    const category    = form.querySelector("#pm_category").value.trim();

    const errors = validateProductFields({ title, description, price: priceRaw, category });

    if (Object.keys(errors).length > 0) {
      if (errors.title)       setFieldError("pm_title_error", errors.title);
      if (errors.description) setFieldError("pm_description_error", errors.description);
      if (errors.price)       setFieldError("pm_price_error", errors.price);
      if (errors.category)    setFieldError("pm_category_error", errors.category);
      return;
    }

    try {
      updateBtn.disabled = true;
      updateBtn.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span> Updating…`;

      const updated = await updateProduct(id, {
        title,
        description,
        price: Number(priceRaw),
        category,
      });

      onUpdated?.(updated);
      closeModal();
      showToast("update", "Product updated!");
    } catch (err) {
      console.error("updateProduct failed:", err);
      formError.textContent = err.message || "Could not update product.";
      formError.style.display = "block";
      showToast("error", err.message || "Something went wrong");
    } finally {
      updateBtn.disabled = false;
      updateBtn.textContent = "Update Product";
    }
  });
}

export async function openEditProductModal(id, { onUpdated } = {}) {
  // Show modal with loading state immediately
  openModal({
    title: `Edit Product #${id}`,
    contentHtml: `
      <div class="loading">
        <span class="spinner" aria-hidden="true"></span>
        <span>Loading product…</span>
      </div>
    `,
  });

  try {
    const product = await getSingleProduct(id);
    const body = document.querySelector("#modalRoot .modal-body");
    if (body) body.innerHTML = editFormHtml(product);
    wireEditForm({ onUpdated });
  } catch (err) {
    console.error("openEditProductModal load failed:", err);
    const body = document.querySelector("#modalRoot .modal-body");
    if (body) body.innerHTML = `<p class="muted">Could not load product details.</p>`;
    showToast("error", "Could not load product details");
  }
}