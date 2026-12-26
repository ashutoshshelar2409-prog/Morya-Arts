import {defineType, defineField} from 'sanity'
import {StarIcon} from '@sanity/icons'

export const review = defineType({
  name: 'review',
  title: 'Google Review',
  type: 'document',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'authorName',
      title: 'Reviewer name',
      type: 'string',
      description: 'Copy the name exactly as shown on Google Reviews.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'rating',
      title: 'Star rating (1 to 5)',
      type: 'number',
      initialValue: 5,
      options: {
        list: [
          {title: '5 stars', value: 5},
          {title: '4 stars', value: 4},
          {title: '3 stars', value: 3},
          {title: '2 stars', value: 2},
          {title: '1 star', value: 1},
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required().integer().min(1).max(5),
    }),
    defineField({
      name: 'quote',
      title: 'Review text',
      type: 'text',
      rows: 4,
      description: 'Paste the real customer review from Google.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'dateLabel',
      title: 'Date / time label (optional)',
      type: 'string',
      description: 'Example: March 2026',
    }),
    defineField({
      name: 'sourceUrl',
      title: 'Link to review on Google (optional)',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['https', 'http']}),
    }),
  ],
  preview: {
    select: {
      title: 'authorName',
      rating: 'rating',
      subtitle: 'quote',
    },
    prepare({title, rating, subtitle}) {
      const stars = rating ? '★'.repeat(rating) : ''
      return {
        title: title ? `${title} ${stars}` : 'Untitled review',
        subtitle,
      }
    },
  },
})
