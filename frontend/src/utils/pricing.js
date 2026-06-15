export function calculatePlanPrice(users) {
  const n = Math.max(1, Number(users) || 1)
  if (n <= 3) {
    return { plan: 'FREE', price: 0, label: 'Free', detail: 'Up to 3 users', requiresPayment: false }
  }
  if (n <= 10) {
    return {
      plan: 'STANDARD',
      price: 4000,
      label: 'Rs. 4,000',
      detail: '4–10 users flat rate',
      requiresPayment: true,
    }
  }
  const price = 400 * n
  return {
    plan: 'ENTERPRISE',
    price,
    label: `Rs. ${price.toLocaleString('en-NP')}`,
    detail: `Rs. 400 × ${n} users`,
    requiresPayment: true,
  }
}

export function checkoutPath(teamSize) {
  return `/checkout?users=${teamSize}`
}

export function loginPathForCheckout(teamSize) {
  return `/login?next=${encodeURIComponent(checkoutPath(teamSize))}`
}
