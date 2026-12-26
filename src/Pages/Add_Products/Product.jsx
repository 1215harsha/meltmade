import { addDoc, collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { _db } from "../../backend/Backend";

export async function Product(product_details) {
  return await addDoc(collection(_db, "meltmade-products"), {
    ...product_details,
    product_price: Number(product_details.product_price),
    product_quantity: Number(product_details.product_quantity),
    product_weight: Number(product_details.product_weight),
    product_shelf_life: Number(product_details.product_shelf_life),
    createdAt: Date.now(),
  })
}

export async function getProducts() {
  const snap = await getDocs(collection(_db, "meltmade-products"))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getProductById(id) {
  const snap = await getDoc(doc(_db, "meltmade-products", id))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export async function getMyOrders(uid) {
  const snap = await getDocs(query(collection(_db, "orders"), where("userId", "==", uid)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.createdAt - a.createdAt)
}