import {defineType, defineField, defineArrayMember} from 'sanity'
import {CogIcon} from '@sanity/icons'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({
      name: 'businessName',
      title: 'Business name',
      type: 'string',
      initialValue: 'Morya Arts & Decoration',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'image',
      description: 'Optional. If left empty, the website uses the default logo file.',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          initialValue: 'Morya Arts & Decoration',
        }),
      ],
    }),
    defineField({
      name: 'heroHeading',
      title: 'Home hero heading',
      type: 'string',
      description: 'Optional short headline at the top of the home page.',
      initialValue: 'Traditional Decor for a Better Tomorrow',
    }),
    defineField({
      name: 'heroSubtext',
      title: 'Home hero subtext',
      type: 'text',
      rows: 2,
      description: 'Optional short line beneath the headline.',
      initialValue:
        'Explore religious statues, home decor, festive pieces, antique collectibles, and herbal soaps & powders in Hadapsar, Pune. Order directly on WhatsApp.',
    }),
    defineField({
      name: 'aboutStory',
      title: 'About story (optional)',
      type: 'text',
      rows: 5,
      description: 'Write a short, real introduction about Morya Arts & Decoration.',
    }),
    defineField({
      name: 'whatsappNumber',
      title: 'WhatsApp number (digits only, with country code)',
      type: 'string',
      description: 'Example: 919405610529 (no spaces, dashes, or + sign).',
      initialValue: '919405610529',
      validation: (rule) =>
        rule
          .required()
          .regex(/^\d{10,15}$/)
          .error('Enter 10 to 15 digits including country code (e.g. 919405610529).'),
    }),
    defineField({
      name: 'phones',
      title: 'Phone numbers',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      initialValue: ['9405610529', '7776076076'],
    }),
    defineField({
      name: 'address',
      title: 'Shop address',
      type: 'text',
      rows: 3,
      initialValue:
        '18/3D, Opp Ganesh Colony, Morya Group Mitra Mandal, Ghondalenagar, Hadapsar, Pune - 411028',
    }),
    defineField({
      name: 'tagline',
      title: 'Main tagline',
      type: 'string',
      initialValue: 'Bring Tradition | Add Beauty | Create Positive Vibes',
    }),
    defineField({
      name: 'aboutTagline',
      title: 'About page line',
      type: 'string',
      initialValue: 'Traditional Decor for a Better Tomorrow',
    }),
    defineField({
      name: 'instagramUrl',
      title: 'Instagram link',
      type: 'url',
      description: 'Optional. Full URL starting with https://',
      validation: (rule) => rule.uri({scheme: ['https', 'http']}),
    }),
    defineField({
      name: 'googleReviewsUrl',
      title: 'Google Reviews link (optional)',
      type: 'url',
      description:
        'Paste your Google Business Profile reviews link so customers can read or leave a review.',
      validation: (rule) => rule.uri({scheme: ['https', 'http']}),
    }),
    defineField({
      name: 'googleRating',
      title: 'Google rating (optional)',
      type: 'number',
      description: 'Example: 4.8 (only fill in your real rating from Google).',
      validation: (rule) => rule.min(1).max(5),
    }),
    defineField({
      name: 'googleReviewCount',
      title: 'Google review count (optional)',
      type: 'number',
      description: 'Total number of reviews shown on your Google listing.',
      validation: (rule) => rule.integer().min(0),
    }),
  ],
  preview: {
    select: {title: 'businessName'},
    prepare({title}) {
      return {title: title || 'Site settings'}
    },
  },
})
