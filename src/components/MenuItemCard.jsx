import { memo } from 'react'

function MenuItemCard({ item, onAdd }) {
  const isAvailable = item.available !== false;
  return (
    <article className="card menu-card">
      {/* show the photo if the URL exists, otherwise show the letter thumbnail */}
      {item.photoUrl ? (
        <img className="photo" src={item.photoUrl} alt={item.name} />
      ) : (
        <div className="thumb">
          {item.name ? item.name.charAt(0).toUpperCase() : '?'}
        </div>
      )}
      
      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      
      <button className="btn" disabled={!isAvailable} onClick={() => onAdd(item)}>
        {isAvailable ? 'Add to cart' : 'Sold out'}
      </button>
    </article>
  )
}
 
export default memo(MenuItemCard)
