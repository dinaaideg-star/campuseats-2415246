import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { placeOrders } from '../services/orders.js'
import CartItem from '../components/CartItem.jsx'
import CheckoutForm from '../components/CheckoutForm.jsx'

function CartPage() {
  const { cart, changeQty, removeFromCart, clearCart, total } = useCart()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [error, setError] = useState('')

  async function handlePlaceOrder(details) {
    setError('')
    try {
      // TODO 4 filled: Send to cloud, clear local cart, and go to orders page
      await placeOrders(user, cart, details)
      clearCart()
      navigate('/orders')
    } catch (err) {
      setError(`Could not place the order: ${err.message}`)
    }
  }
  
  if (cart.length === 0) {
    return (
      <section>
        <h2 className="section-title">Your cart</h2>
        <p className="muted">Your cart is empty. Pick something from a menu first.</p>
      </section>
    )
  }

  return (
    <section>
      <h2 className="section-title">Your cart</h2>
      <div className="cart-layout">
        <div className="card">
          <ul className="cart-list">
            {cart.map((line) => (
              <CartItem key={line.item.id} line={line} 
                        onChangeQty={changeQty} onRemove={removeFromCart}/>
            ))}
          </ul>
          <p className="cart-total">Total: RM {total.toFixed(2)}</p>
          {error && <p className="field-error" role="alert">{error}</p>}
        </div>
        <CheckoutForm defaultName={user?.displayName ?? ''} onPlaceOrder={handlePlaceOrder} />
      </div>
    </section>
  )
}

export default CartPage