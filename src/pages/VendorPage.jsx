import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import MenuList from '../components/MenuList.jsx'
import DietaryFilter from '../components/DietaryFilter.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function VendorPage() {
  const { id } = useParams() // gets :id from URL
  const [searchParams, setSearchParams] = useSearchParams()

  const tagsParam = searchParams.get('tags')
  const selectedTags = useMemo(
    () => (tagsParam ? tagsParam.split(',') : []),
    [tagsParam],
  )
  const { vendor, menu, loading, error } = useVendor(id, selectedTags)

  // update URL when a checkbox is clicked
  function handleToggleTag(tag) {
    let newTags = [...selectedTags]
    
    if (newTags.includes(tag)) {
      newTags = newTags.filter(t => t !== tag)
    } else {
      newTags.push(tag)
    }
    setSearchParams(newTags.length === 0 ? {} : { tags: newTags.join(',') })
  }
  
  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  
  if (!vendor) {
    return (
      <div className="card">
        <h2>Vendor not found</h2>
        <p className="muted">
          <Link to="/">Back to vendors</Link>
        </p>
      </div>
    )
  }

  const items = menu ? menu.map((item) => ({ ...item, vendorName: vendor.name, vendorOwnerUid: vendor.ownerUid ?? null })) : []

  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>
      
      <DietaryFilter 
        selectedTags={selectedTags} 
        onToggleTag={handleToggleTag} 
      />

      {items.length > 0 ? (
        <MenuList items={items} />
      ) : (
        <p className="muted" style={{ marginTop: '1rem' }}>No items match your dietary filters.</p>
      )}
    </section>
  )
}

export default VendorPage
