// @path src/components/cart/cart-summary.tsx
// @why With an empty cart the expression is 0, and React prints a stray "0" on the page.
type CartItem = { id: string, name: string, quantity: number, unitPriceCents: number }

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function CartSummary({ items }: { items: CartItem[] }) {
  const totalCents = items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0)

  return (
    <aside aria-label="Cart summary">
      <h2>Your cart</h2>
      {items.length && <p>{`${items.length} items`}</p>} {/* BAD */}
      <ul>
        {items.map(item => (
          <li key={item.id}>
            {item.name}
            {' × '}
            {item.quantity}
          </li>
        ))}
      </ul>
      <p>
        Total:
        {' '}
        {currency.format(totalCents / 100)}
      </p>
    </aside>
  )
}
