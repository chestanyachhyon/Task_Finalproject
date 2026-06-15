import { ESEWA_SANDBOX } from '../utils/esewa'

/** Opens eSewa payment in a new browser tab (keeps TaskHub open). */
export function openEsewaPayment(form) {
  const fields = {
    amount: form.amount,
    tax_amount: form.taxAmount,
    total_amount: form.totalAmount,
    transaction_uuid: form.transactionUuid,
    product_code: form.productCode,
    product_service_charge: form.productServiceCharge,
    product_delivery_charge: form.productDeliveryCharge,
    success_url: form.successUrl,
    failure_url: form.failureUrl,
    signed_field_names: form.signedFieldNames,
    signature: form.signature,
  }

  const el = document.createElement('form')
  el.method = 'POST'
  el.action = form.formUrl
  el.target = 'taskhub_esewa_payment'
  el.style.display = 'none'

  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    el.appendChild(input)
  }

  const tab = window.open('', 'taskhub_esewa_payment')
  if (!tab) {
    throw new Error('Popup blocked. Allow popups for this site, then try again.')
  }

  document.body.appendChild(el)
  el.submit()
  document.body.removeChild(el)
  return tab
}

export function sandboxLoginHint() {
  return `Try ID ${ESEWA_SANDBOX.ids[0]} / password ${ESEWA_SANDBOX.password} / OTP ${ESEWA_SANDBOX.otp}`
}
