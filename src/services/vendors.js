import { collection, doc, onSnapshot, writeBatch, query, where } from 'firebase/firestore'
import { db } from '../firebase.js'
 
// Every subscribe function returns an unsubscribe function for useEffect cleanup.
export function subscribeToVendors(onData, onError) {
  return onSnapshot(
    collection(db, 'vendors'),
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}
 
export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}
 
// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
export function subscribeToMenu(vendorId, selectedTags, onData, onError) {
  const menuRef = collection(db, 'vendors', vendorId, 'menu')
  let q = menuRef
  
  // B6: If tags are selected, filter in the database query
  if (selectedTags && selectedTags.length > 0) {
    const tagsToQuery = selectedTags.slice(0, 10) // Firestore limit for array-contains-any is 10 items
    q = query(menuRef, where('tags', 'array-contains-any', tagsToQuery))
  }
  
  // TODO 1: copy subscribeToVendors, but listen to collection(db, 'vendors', vendorId, 'menu')
  // Hint: map each doc to ({ id: d.id, vendorId, ...d.data() }) so the cart knows the vendor.
  return onSnapshot(
    q,
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError,
  )
}
 
// One-off: copy public/api/vendors.json into Firestore. A batch writes all or nothing.
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, 'vendors', id), vendor)
    for (const { id: itemId, ...item } of menu) {
      batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
    }
  }
  await batch.commit()
}
