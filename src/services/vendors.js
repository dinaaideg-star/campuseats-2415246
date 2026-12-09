import { collection, doc, onSnapshot, query, where, addDoc, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase.js'
 
const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }))

// Every subscribe function returns an unsubscribe function for useEffect cleanup.
// Students only see approved stalls (and the rules only allow that query).
export function subscribeToVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', true))
  return onSnapshot(q, (s) => onData(list(s)), onError)
}
 
// listen to the shop owned by a specific user (for the Dashboard)
export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
  return onSnapshot(q, (s) => onData(list(s)[0] ?? null), onError)
}
 
// listen to shops waiting for approval (for the Admin page)
export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', false))
  return onSnapshot(q, (s) => onData(list(s)), onError)
}
 
// student submits an application
export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, 'vendors'), {
    name, location, openHours, isOpen: false,
    approved: false, ownerUid: user.uid, createdAt: serverTimestamp(),
  })
}
 
// Admin approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'vendors', vendor.id), { approved: true })
  batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
  await batch.commit()
}
 
// B3: Dashboard controls
export const setVendorOpen = (vendorId, isOpen) => updateDoc(doc(db, 'vendors', vendorId), { isOpen })
 
export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
  await setDoc(ref, { ...item, photoUrl: item.photoUrl || null, available: true })
}
export const setItemAvailable = (vendorId, itemId, available) => updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available })
export const deleteMenuItem = (vendorId, itemId) => deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))
 
export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

// Week 6: Listen to a specific vendor's menu (with dietary filter support)
// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
export function subscribeToMenu(vendorId, selectedTags, onData, onError) {
  if (typeof selectedTags === 'function') {
    onError = onData;
    onData = selectedTags;
    selectedTags = [];
  }

  const tags = Array.isArray(selectedTags) ? selectedTags : []; // if selectedTags is missing / not array, default  to empty array.
  const menuRef = collection(db, 'vendors', vendorId, 'menu')
  let q = menuRef
  
  // B6: If tags are selected, filter in the database query
  if (tags.length > 0) {
    const tagsToQuery = tags.slice(0, 10) // Firestore limit for array-contains-any is 10 items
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
    batch.set(doc(db, 'vendors', id), { ...vendor, approved: true, ownerUid: null })
    for (const { id: itemId, ...item } of menu) {
      batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
    }
  }
  await batch.commit()
}
