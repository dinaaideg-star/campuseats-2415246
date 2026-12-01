import { useEffect, useState } from 'react'
import { subscribeToVendor, subscribeToMenu } from '../services/vendors.js'
 
// One vendor plus its menu, both live. Two listeners, so two cleanups.
export function useVendor(vendorId, selectedTags) {
  const [vendor, setVendor] = useState(undefined) // undefined = loading, null = not found
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)
 
  useEffect(() => {
    const stopVendor = subscribeToVendor(vendorId, setVendor, (err) => setError(err.message)) // Listener 1
    const stopMenu = subscribeToMenu(vendorId, selectedTags, setMenu, (err) => setError(err.message)) // Listener 2
    // TODO 2: return ONE cleanup function that calls stopVendor() and stopMenu()
    // Hint: return () => { ... }
    return () => { stopVendor(); stopMenu() }
  }, [vendorId, selectedTags])
 
  return { vendor, menu, loading: vendor === undefined && !error, error }
}
