import type {ProductStatus} from './types'

export function cleanPhoneDigits(phone: string): string {
  return phone.replace(/\D/g, '')
}

export function buildProductWhatsAppUrl(params: {
  whatsappNumber: string
  productName: string
  productCode: string
  pageUrl: string
  status: ProductStatus
}): string {
  const number = cleanPhoneDigits(params.whatsappNumber)
  const intro =
    params.status === 'out_of_stock'
      ? `Namaste, I would like to ask about the availability of this item:`
      : `Namaste, I would like to order this item:`

  const message = [
    intro,
    `${params.productName} (Code: ${params.productCode})`,
    params.pageUrl,
  ].join('\n')

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function buildGeneralWhatsAppUrl(whatsappNumber: string, businessName: string): string {
  const number = cleanPhoneDigits(whatsappNumber)
  const message = `Namaste, I have an enquiry for ${businessName}.`
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function getProductButtonLabel(status: ProductStatus): string {
  return status === 'out_of_stock' ? 'Ask about availability' : 'Order on WhatsApp'
}
