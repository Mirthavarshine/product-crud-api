// utils.js — Shared helpers: DOM, modal, toast, escaping.

/** Get a DOM element by id. Throws if missing (helps catch typos). */
export function mustGetEl(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el;
}

/** Escape HTML to prevent XSS when inserting user/API data into innerHTML. */
export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/** Update the status text shown in the table card header. */
export function setStatus(message) {
  mustGetEl("statusText").textContent = message;
}

/**
 * Show a toast notification.
 * @param {"success"|"error"|"update"|"delete"|"info"} type
 * @param {string} message
 */
export function showToast(type, message) {
  const root = mustGetEl("toastRoot");
  const toast = document.createElement("div");
  const safeType = ["success", "error", "update", "delete", "info"].includes(type)
    ? type
    : "info";

  toast.className = `toast toast-${safeType}`;
  toast.setAttribute("role", "status");
  toast.textContent = String(message ?? "");
  root.appendChild(toast);

  // Auto-dismiss after 3 seconds
  setTimeout(() => {
    toast.classList.add("toast-hide");
    setTimeout(() => toast.remove(), 250);
  }, 3000);
}

/**
 * Open the shared modal with given title and HTML content.
 * @param {{ title: string, contentHtml: string }} options
 */
export function openModal({ title, contentHtml }) {
  const root = mustGetEl("modalRoot");

  root.innerHTML = `
    <div class="modal-backdrop" data-modal-close="true"></div>
    <section class="modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <header class="modal-header">
        <h3 class="modal-title">${escapeHtml(title)}</h3>
        <button class="btn btn-ghost" type="button" data-modal-close="true" aria-label="Close">✕</button>
      </header>
      <div class="modal-body">${contentHtml}</div>
    </section>
  `;

  root.classList.add("modal-open");

  // Close on backdrop / close button click
  root.addEventListener("click", (e) => {
    if (e.target.closest("[data-modal-close='true']")) closeModal();
  }, { once: true });

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  }, { once: true });
}

/** Close and clear the modal. */
export function closeModal() {
  const root = mustGetEl("modalRoot");
  root.classList.remove("modal-open");
  root.innerHTML = "";
}