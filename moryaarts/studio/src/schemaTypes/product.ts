import {defineType, defineField, defineArrayMember} from 'sanity'
import {PackageIcon} from '@sanity/icons'

export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  icon: PackageIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Product name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Web address slug',
      type: 'slug',
      description: 'Click Generate to fill this automatically from the product name.',
      options: {
        source: 'name',
        maxLength: 96,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'productCode',
      title: 'Product code',
      type: 'string',
      description: 'Must be unique for every product (for example: RS-001, HD-002).',
      validation: (rule) =>
        rule.required().custom(async (value, context) => {
          if (!value) return true
          const trimmed = value.trim()
          const client = context.getClient({apiVersion: '2026-03-01'})
          const id = context.document?._id?.replace(/^drafts\./, '') ?? ''
          const count = await client.fetch<number>(
            `count(*[_type == "product" && lower(productCode) == lower($code) && !(_id in [$id, "drafts." + $id])])`,
            {code: trimmed, id}
          )
          return count === 0 || 'This product code is already used by another product.'
        }),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{type: 'category'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'photos',
      title: 'Photos',
      type: 'array',
      description:
        'Upload one or multiple photos of this item (front, side, close-up, size reference). Drag to reorder — the first photo is shown on catalogue cards. Click ⋯ → Remove to delete a photo.',
      of: [
        defineArrayMember({
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt text (short description of the photo)',
              type: 'string',
              description: 'Required for accessibility and search engines.',
              validation: (rule) => rule.required().error('Please add a short description of the photo.'),
            }),
          ],
          preview: {
            select: {
              title: 'alt',
              media: 'asset',
            },
            prepare({title, media}) {
              return {
                title: title || 'Photo (add alt text)',
                media,
              }
            },
          },
        }),
      ],
      validation: (rule) => rule.required().min(1).error('Add at least one photo.'),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      initialValue: 'available',
      options: {
        list: [
          {title: 'Available', value: 'available'},
          {title: 'Out of stock', value: 'out_of_stock'},
          {title: 'Hidden (removed from website)', value: 'hidden'},
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'price',
      title: 'Price (INR)',
      type: 'number',
      description: 'Optional. Leave empty to display "Price on request".',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'material',
      title: 'Material',
      type: 'string',
      description: 'Optional (for example: Brass, Terracotta, Resin, Herbal blend).',
    }),
    defineField({
      name: 'size',
      title: 'Size',
      type: 'string',
      description: 'Optional (for example: 12 inches height).',
    }),
    defineField({
      name: 'weightOrPackSize',
      title: 'Weight or pack size',
      type: 'string',
      description: 'Optional (for example: 100 g bar, 250 g jar, 1.2 kg).',
    }),
    defineField({
      name: 'ingredients',
      title: 'Ingredients',
      type: 'text',
      rows: 3,
      description: 'Optional — mainly for herbal soaps and powders.',
    }),
    defineField({
      name: 'customisable',
      title: 'Customisable',
      type: 'string',
      options: {
        list: [
          {title: 'Yes', value: 'yes'},
          {title: 'No', value: 'no'},
        ],
        layout: 'radio',
      },
      description: 'Optional. Choose Yes if this item can be made to order.',
    }),
    defineField({
      name: 'amazonUrl',
      title: 'Amazon product link',
      type: 'url',
      fieldset: 'marketplaces',
      description: 'Optional. Paste the full Amazon link starting with https://',
      validation: (rule) => rule.uri({scheme: ['https', 'http']}),
    }),
    defineField({
      name: 'flipkartUrl',
      title: 'Flipkart product link',
      type: 'url',
      fieldset: 'marketplaces',
      description: 'Optional. Paste the full Flipkart link starting with https://',
      validation: (rule) => rule.uri({scheme: ['https', 'http']}),
    }),
    defineField({
      name: 'meeshoUrl',
      title: 'Meesho product link',
      type: 'url',
      fieldset: 'marketplaces',
      description: 'Optional. Paste the full Meesho link starting with https://',
      validation: (rule) => rule.uri({scheme: ['https', 'http']}),
    }),
  ],
  fieldsets: [
    {
      name: 'marketplaces',
      title: 'Online marketplace links (optional)',
      description: 'Add links if this item is also sold on Amazon, Flipkart, or Meesho. Leave empty to hide the button.',
      options: {collapsible: true, collapsed: false},
    },
  ],
  preview: {
    select: {
      title: 'name',
      code: 'productCode',
      status: 'status',
      categoryName: 'category.name',
      media: 'photos.0',
    },
    prepare({title, code, status, categoryName, media}) {
      const statusLabel =
        status === 'out_of_stock'
          ? 'Out of stock'
          : status === 'hidden'
            ? 'Hidden'
            : 'Available'
      return {
        title: title || 'Untitled product',
        subtitle: [code, categoryName, statusLabel].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
