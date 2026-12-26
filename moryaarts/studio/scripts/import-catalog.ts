import fs from 'node:fs'
import path from 'node:path'
import {createClient} from '@sanity/client'

const SCRATCH_DIR =
  'C:\\Users\\ASHUTOSH\\.gemini\\antigravity\\brain\\9f6833f1-068b-4ca3-806e-6568e26ce1e6\\scratch\\catalog-extract'
const DATA_PATH = path.join(SCRATCH_DIR, 'catalog-data.json')
const MEDIA_DIR = path.join(SCRATCH_DIR, 'media')

const DRY_RUN = process.argv.includes('--dry-run')

function loadEnvFile(envPath: string) {
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx).trim()
    let val = trimmed.slice(idx + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (!process.env[key]) {
      process.env[key] = val
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), '.env'))

const projectId =
  process.env.PUBLIC_SANITY_PROJECT_ID || process.env.SANITY_STUDIO_PROJECT_ID || 'n7glskip'
const dataset =
  process.env.PUBLIC_SANITY_DATASET || process.env.SANITY_STUDIO_DATASET || 'production'
const token = process.env.SANITY_API_TOKEN

if (!DRY_RUN && !token) {
  console.error('Missing SANITY_API_TOKEN in studio/.env')
  process.exit(1)
}

interface RawCell {
  col: string
  ref: string
  val: string
}

interface RawRow {
  row: number
  cells: RawCell[]
}

interface RawImage {
  col: number
  media: string
  mediaPath: string
}

interface RawSheet {
  sheet: string
  images: RawImage[]
  rows: RawRow[]
}

interface ParsedProduct {
  sheet: string
  productCode: string
  name: string
  slug: string
  categorySlug: string
  material?: string
  size?: string
  weightOrPackSize?: string
  images: RawImage[]
}

const CATEGORIES = [
  {name: 'Religious Statues', slug: 'religious-statues', sortOrder: 1},
  {name: 'Home Decor', slug: 'home-decor', sortOrder: 2},
  {name: 'Decorative Figurines', slug: 'decorative-figurines', sortOrder: 3},
  {name: 'Festive Decoration', slug: 'festive-decoration', sortOrder: 4},
  {name: 'Antique Collectibles', slug: 'antique-collectibles', sortOrder: 5},
  {name: 'Herbal Soaps & Powders', slug: 'herbal-soaps-and-powders', sortOrder: 6},
]

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[–—]/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 88)
}

function guessCategorySlug(name: string): string {
  const n = name.toLowerCase()
  if (
    /ganesh|ganpati|shiva|adiyogi|lakshmi|vitthal|rukmini|swami|samarth|shankar maharaj|tukaram|dnyaneshwar|tuljabhavani|lord ram|saraswati|kamdhenu|buddha|monk/.test(
      n
    )
  ) {
    if (/monk/.test(n)) return 'decorative-figurines'
    if (/wall|hanging|mural/.test(n)) return 'home-decor'
    return 'religious-statues'
  }
  if (/soap|powder|ubtan|herbal/.test(n)) return 'herbal-soaps-and-powders'
  if (/rickshaw|bullock cart|cannon|hourglass|tic tac toe|antique/.test(n)) {
    return 'antique-collectibles'
  }
  if (/diya|lantern|lamp|sindoor|dhoop|incense|key holder|keychain|jhula|plaque|rajmudra/.test(n)) {
    return 'home-decor'
  }
  if (/shivaji|sambhaji|maratha|warrior king|panther|elephant|hathi|crane|bird|figurine/.test(n)) {
    return 'decorative-figurines'
  }
  return 'home-decor'
}

function findRow(rows: RawRow[], pattern: RegExp): RawRow | undefined {
  return rows.find((r) => pattern.test(r.cells[0]?.val ?? ''))
}

function parseCatalog(): ParsedProduct[] {
  const raw: RawSheet[] = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8').replace(/^\uFEFF/, ''))
  const products: ParsedProduct[] = []

  for (const sheet of raw) {
    const nameRow = findRow(sheet.rows, /product name/i)
    if (!nameRow) continue
    const nameCells = nameRow.cells.slice(1)
    if (nameCells.length === 0) continue

    const matRow = findRow(sheet.rows, /^material/i)
    const dimRow = findRow(sheet.rows, /dimension/i)
    const wtRow = findRow(sheet.rows, /weight/i)

    const num = String(sheet.sheet).padStart(2, '0')
    const sharedMat = matRow?.cells[1]?.val
    const sharedDim = dimRow?.cells[1]?.val
    const sharedWt = wtRow?.cells[1]?.val

    if (nameCells.length === 1) {
      const name = nameCells[0].val.replace(/\s+/g, ' ').trim()
      const code = `CAT-${num}`
      products.push({
        sheet: sheet.sheet,
        productCode: code,
        name,
        slug: `${slugify(name)}-${code.toLowerCase()}`,
        categorySlug: guessCategorySlug(name),
        material: sharedMat,
        size: sharedDim,
        weightOrPackSize: sharedWt,
        images: sheet.images,
      })
    } else {
      // Multi-variant sheet: split images evenly/by order across variants
      const count = nameCells.length
      const letters = ['A', 'B', 'C', 'D', 'E']
      nameCells.forEach((cell, idx) => {
        const name = cell.val.replace(/\s+/g, ' ').trim()
        const code = `CAT-${num}${letters[idx] || idx + 1}`
        const colMat = matRow?.cells.find((c) => c.col === cell.col)?.val || sharedMat
        const colDim = dimRow?.cells.find((c) => c.col === cell.col)?.val || sharedDim
        const colWt = wtRow?.cells.find((c) => c.col === cell.col)?.val || sharedWt

        const imgsForVariant =
          sheet.images.length === count
            ? [sheet.images[idx]]
            : sheet.images.filter((_, imgIdx) => imgIdx % count === idx)

        products.push({
          sheet: sheet.sheet,
          productCode: code,
          name,
          slug: `${slugify(name)}-${code.toLowerCase()}`,
          categorySlug: guessCategorySlug(name),
          material: colMat,
          size: colDim,
          weightOrPackSize: colWt,
          images: imgsForVariant.length > 0 ? imgsForVariant : sheet.images.slice(0, 1),
        })
      })
    }
  }

  return products
}

async function run() {
  const products = parseCatalog()
  const totalImgs = products.reduce((sum, p) => sum + p.images.length, 0)

  const byCat = new Map<string, number>()
  for (const p of products) {
    byCat.set(p.categorySlug, (byCat.get(p.categorySlug) ?? 0) + 1)
  }

  console.log(`Parsed ${products.length} products with ${totalImgs} photos from Catalog.xlsx`)
  console.log('Category breakdown:')
  for (const [cat, cnt] of byCat.entries()) {
    console.log(`  - ${cat}: ${cnt}`)
  }

  if (DRY_RUN) {
    console.log('\nSample products:')
    for (const p of products.slice(0, 12)) {
      console.log(`  ${p.productCode} | ${p.categorySlug} | ${p.images.length} img | ${p.name}`)
    }
    return
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion: '2026-03-01',
    token,
    useCdn: false,
  })

  // Ensure all 6 categories exist
  const catIdBySlug = new Map<string, string>()
  for (const cat of CATEGORIES) {
    const existing = await client.fetch<{_id: string} | null>(
      `*[_type == "category" && slug.current == $slug][0]{_id}`,
      {slug: cat.slug}
    )
    if (existing?._id) {
      catIdBySlug.set(cat.slug, existing._id)
    } else {
      const created = await client.create({
        _type: 'category',
        name: cat.name,
        slug: {_type: 'slug', current: cat.slug},
        sortOrder: cat.sortOrder,
      })
      catIdBySlug.set(cat.slug, created._id)
      console.log(`Created category: ${cat.name}`)
    }
  }

  // Upload products (idempotent: skips if productCode already exists)
  let createdCount = 0
  let skippedCount = 0
  let uploadedImages = 0

  for (const p of products) {
    const existing = await client.fetch<{_id: string} | null>(
      `*[_type == "product" && lower(productCode) == lower($code)][0]{_id}`,
      {code: p.productCode}
    )
    if (existing?._id) {
      skippedCount++
      console.log(`[skip] ${p.productCode} already exists`)
      continue
    }

    const photos: Array<{
      _key: string
      _type: 'image'
      alt: string
      asset: {_type: 'reference'; _ref: string}
    }> = []

    for (let i = 0; i < p.images.length; i++) {
      const imgFile = p.images[i].media
      const imgPath = path.join(MEDIA_DIR, imgFile)
      if (!fs.existsSync(imgPath)) {
        console.warn(`  Missing image file: ${imgPath}`)
        continue
      }
      const ext = path.extname(imgFile).toLowerCase()
      const contentType =
        ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg'

      const asset = await client.assets.upload('image', fs.createReadStream(imgPath), {
        filename: `${p.productCode.toLowerCase()}-${i + 1}${ext}`,
        contentType,
      })
      photos.push({
        _key: `img-${i + 1}`,
        _type: 'image',
        alt: p.images.length > 1 ? `${p.name} — view ${i + 1}` : p.name,
        asset: {_type: 'reference', _ref: asset._id},
      })
      uploadedImages++
    }

    if (photos.length === 0) {
      console.warn(`[warn] Skipping ${p.productCode} — no valid photos found`)
      continue
    }

    const categoryId = catIdBySlug.get(p.categorySlug)!
    await client.create({
      _type: 'product',
      name: p.name,
      slug: {_type: 'slug', current: p.slug},
      productCode: p.productCode,
      category: {_type: 'reference', _ref: categoryId},
      photos,
      status: 'available',
      material: p.material || undefined,
      size: p.size || undefined,
      weightOrPackSize: p.weightOrPackSize || undefined,
    })

    createdCount++
    console.log(`[ok ${createdCount}/${products.length}] ${p.productCode} (${photos.length} img) — ${p.name}`)
  }

  console.log(
    `\nDone! Created ${createdCount} products, skipped ${skippedCount} existing, uploaded ${uploadedImages} photos.`
  )
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
