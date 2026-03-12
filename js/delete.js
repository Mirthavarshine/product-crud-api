// delete.js — Delete confirmation modal + API call.

import { deleteProduct as apiDeleteProduct } from "./api.js";
import { closeModal, openModal, showToast } from "./utils.js";

function confirmHtml(title) {
  return `
    <div class="form-grid">
      <div id="deleteFormError" class="form-error" style="display:none;"></div>

      <p style="margin:0;color:var(--text-2);line-height:1.7">
        Are you sure you want to delete
        <strong style="color:var(--text)">${title || "this product"}</strong>?
        <br><span style="font-size:12px;color:var(--muted)">This action cannot be undone.</span>
      </p>

      <div class="row-actions" style="margin-top:4px">
        <button class="btn btn-delete" id="del_confirmBtn" type="button">Yes, Delete</button>
        <button class="btn btn-ghost" id="del_cancelBtn" type="button">Cancel</button>
      </div>
    </div>
  `;
}

/**
 * Show a confirmation modal and delete the product if confirmed.
 * @param {number} id - Product id
 * @param {string} title - Product title (shown in modal)
 * @param {{ onDeleted: (id: number) => void }} callbacks
 */
export async function confirmDeleteProduct(id, title, { onDeleted } = {}) {
  openModal({
    title: "Delete Product",
    contentHtml: confirmHtml(title),
  });

  const cancelBtn  = document.getElementById("del_cancelBtn");
  const confirmBtn = document.getElementById("del_confirmBtn");
  const formError  = document.getElementById("deleteFormError");
  if (!cancelBtn || !confirmBtn || !formError) return;

  cancelBtn.addEventListener("click", () => closeModal());

  confirmBtn.addEventListener("click", async () => {
    const originalLabel = confirmBtn.textContent;

    try {
      cancelBtn.disabled  = true;
      confirmBtn.disabled = true;
      confirmBtn.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span> Deleting…`;

      await apiDeleteProduct(id);

      // Notify app.js so products[] is updated
      onDeleted?.(id);
      closeModal();
      showToast("delete", "Product deleted.");
    } catch (err) {
      console.error("deleteProduct failed:", err);
      formError.textContent = err.message || "Could not delete product.";
      formError.style.display = "block";
    } finally {
      // Restore button state if modal is still open
      if (document.body.contains(confirmBtn)) {
        cancelBtn.disabled  = false;
        confirmBtn.disabled = false;
        confirmBtn.textContent = originalLabel;
      }
    }
  });
}