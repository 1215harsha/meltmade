import catalog from '../../catalog.json'
export async function getProducts() { return catalog }
export async function getProductById(id) { return catalog.find(product=>product.id===id) || null }
