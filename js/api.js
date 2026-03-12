// api.js — ALL network requests live here.
// Other files import from this file and never use fetch() directly.

const BASE_URL = "https://dummyjson.com";

/**
 * Throws a readable error if the response is not OK.
 */
const fetchJson = async(path, options = {}) =>{
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = data?.message ? ` – ${data.message}` : "";
    throw new Error(`API error ${res.status} (${res.statusText})${msg}`);
  }

  return data;
}

/** GET /products?limit=100 */
export const getAllProducts = async () => {
  try {
    return await fetchJson("/products?limit=100", { method: "GET" });
  } catch (err) {
    console.error("getAllProducts failed:", err);
    throw err;
  }
};

/** GET /products/:id */
export const getSingleProduct =  async(id) => {
  try {
    if (!id && id !== 0) throw new Error("Product id is required.");
    return await fetchJson(`/products/${id}`, { method: "GET" });
  } catch (err) {
    console.error("getSingleProduct failed:", err);
    throw err;
  }
}

/** POST /products/add */
export const addProduct = async (data) =>{
  try {
    if (!data) throw new Error("Product data is required.");
    return await fetchJson("/products/add", {
      method: "POST",
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.error("addProduct failed:", err);
    throw err;
  }
}

/** PUT /products/:id */
export const updateProduct = async(id, data) => {
  try {
    if (!id && id !== 0) throw new Error("Product id is required.");
    if (!data) throw new Error("Product data is required.");
    return await fetchJson(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.error("updateProduct failed:", err);
    throw err;
  }
}

/** DELETE /products/:id */
export const  deleteProduct = async(id) => {
  try {
    if (!id && id !== 0) throw new Error("Product id is required.");
    return await fetchJson(`/products/${id}`, { method: "DELETE" });
  } catch (err) {
    console.error("deleteProduct failed:", err);
    throw err;
  }
}

/** GET /products/search?q=query */
export const searchProducts = async(query) =>{
  try {
    const q = String(query ?? "").trim();
    if (!q) throw new Error("Search query is required.");
    return await fetchJson(
      `/products/search?q=${encodeURIComponent(q)}`,
      { method: "GET" }
    );
  } catch (err) {
    console.error("searchProducts failed:", err);
    throw err;
  }
}