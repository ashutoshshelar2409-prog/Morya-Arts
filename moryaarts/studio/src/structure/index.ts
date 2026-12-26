import type {StructureResolver} from 'sanity/structure'
import {CogIcon, PackageIcon, StarIcon, TagIcon} from '@sanity/icons'

const SINGLETON_TYPES = ['siteSettings']
const LISTED_TYPES = ['product', 'category', 'review']

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Catalogue')
    .items([
      S.listItem()
        .title('Site settings')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Site settings')),
      S.divider(),
      S.documentTypeListItem('product').title('Products').icon(PackageIcon),
      S.documentTypeListItem('category').title('Categories').icon(TagIcon),
      S.documentTypeListItem('review').title('Google Reviews').icon(StarIcon),
      ...S.documentTypeListItems().filter(
        (listItem) =>
          !SINGLETON_TYPES.includes(listItem.getId() ?? '') &&
          !LISTED_TYPES.includes(listItem.getId() ?? '')
      ),
    ])
