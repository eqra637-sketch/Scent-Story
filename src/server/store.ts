import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getStore } from '@netlify/blobs';
import type {
  ContactMessage,
  CustomerRecord,
  NewsletterSubscriber,
  Order,
  Product,
  Review,
  SiteSettings,
} from '../types';

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  role: 'admin';
  passwordHash: string;
  createdAt: string;
}

export interface DatabaseSchema {
  products: Product[];
  orders: Order[];
  customers: CustomerRecord[];
  users: AdminUserRecord[];
  settings: SiteSettings;
  reviews: Review[];
  newsletterSubscribers: NewsletterSubscriber[];
  contactMessages: ContactMessage[];
  sessionSecret?: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'scent_story_db.json');
const TMP_DB_FILE = '/tmp/scent_story_db.json';
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');
const TMP_UPLOADS_DIR = '/tmp/scent_story_uploads';

const BLOB_DB_STORE = 'scent-story-db';
const BLOB_DB_KEY = 'store-v1';
const BLOB_MEDIA_STORE = 'scent-story-media';

export function isNetlifyRuntime(): boolean {
  const g = globalThis as { netlifyBlobsContext?: unknown };
  return Boolean(process.env.NETLIFY === 'true' || process.env.NETLIFY_BLOBS_CONTEXT || g.netlifyBlobsContext);
}

function createInitialData(): DatabaseSchema {
  const now = new Date().toISOString();

  const products: Product[] = [
    {
      id: 'prod-noir-veil',
      name: 'NOIR VEIL',
      slug: 'noir-veil',
      category: "Men's Perfumes",
      description:
        'An intense and captivating fragrance for the modern gentleman. Noir Veil combines bold woody notes with sophisticated warmth to create a powerful and unforgettable impression.',
      price: 3500,
      volume: '50ml',
      fragranceNotes: {
        top: 'Bergamot and Black Pepper',
        middle: 'Cedarwood and Lavender',
        base: 'Amber and Musk',
      },
      imageUrl: '/src/assets/images/perfume_noir_veil_1796847596966.jpg',
      stock: 42,
      featured: true,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-aura-reign',
      name: 'AURA REIGN',
      slug: 'aura-reign',
      category: "Men's Perfumes",
      description:
        'Created for the confident man who commands attention without saying a word. Aura Reign offers a sophisticated blend of freshness, spice, and rich woody notes.',
      price: 4000,
      volume: '50ml',
      fragranceNotes: {
        top: 'Citrus and Cardamom',
        middle: 'Saffron and Aromatic Herbs',
        base: 'Sandalwood and Amber',
      },
      imageUrl: '/src/assets/images/perfume_aura_reign_1796847596940.jpg',
      stock: 36,
      featured: true,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-velvet-bloom',
      name: 'VELVET BLOOM',
      slug: 'velvet-bloom',
      category: "Women's Perfumes",
      description:
        'Soft, feminine, and beautifully unforgettable. Velvet Bloom is a graceful fragrance inspired by blooming flowers, delicate sweetness, and timeless elegance.',
      price: 3200,
      volume: '50ml',
      fragranceNotes: {
        top: 'Pear and Mandarin',
        middle: 'Rose and Jasmine',
        base: 'Vanilla and White Musk',
      },
      imageUrl: '/src/assets/images/perfume_velvet_bloom_1796847597863.jpg',
      stock: 48,
      featured: true,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'prod-blush-eclat',
      name: 'BLUSH ÉCLAT',
      slug: 'blush-eclat',
      category: "Women's Perfumes",
      description:
        'A charming and radiant fragrance for the woman who loves to make every moment special. Blush Éclat blends fruity freshness with soft floral sweetness.',
      price: 2500,
      volume: '50ml',
      fragranceNotes: {
        top: 'Strawberry and Peach',
        middle: 'Peony and Orange Blossom',
        base: 'Vanilla and Cashmere Musk',
      },
      imageUrl: '/src/assets/images/perfume_blush_eclat_1796847597780.jpg',
      stock: 54,
      featured: true,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const settings: SiteSettings = {
    brandName: 'SCENT STORY',
    tagline: 'Every Fragrance Tells a Story.',
    announcementText: 'Discover Your Signature Scent | Nationwide Delivery Across Pakistan',
    heroHeading: 'YOUR SCENT. YOUR STORY.',
    heroSubheading:
      'Discover fragrances that express your personality, create memories, and leave a lasting impression.',
    heroBannerUrl: '/src/assets/images/hero_scent_story_1796847596649.jpg',
    contactNumber: '03366222922',
    whatsappNumber: '923366222922',
    supportEmail: 'concierge@scentstory.pk',
    aboutHeading: 'Crafted in Pakistan for Those Who Remember',
    aboutDescription:
      'Born from a devotion to fine perfumery and accessible luxury, SCENT STORY composes concentrated Eau de Parfum blends tailored for the South Asian climate—balancing crisp openings, expressive botanical hearts, and skin-hugging amber and musk bases that endure from morning meetings to evening gatherings.',
    deliveryCharges: 250,
    freeDeliveryThreshold: 6000,
    bankTransferEnabled: false,
    bankTransferDetails: '',
    instagramUrl: 'https://instagram.com/scentstory.pk',
    facebookUrl: 'https://facebook.com/scentstory.pk',
    tiktokUrl: 'https://tiktok.com/@scentstory.pk',
    updatedAt: now,
  };

  const reviews: Review[] = [
    {
      id: 'rev-1',
      authorName: 'Hamza Tariq',
      city: 'Lahore',
      productName: 'NOIR VEIL',
      rating: 5,
      comment:
        'Wore Noir Veil to a winter walima in Lahore and received compliments all evening. Easily lasts 8+ hours on fabric with a refined woody dry-down.',
      verified: true,
      createdAt: now,
    },
    {
      id: 'rev-2',
      authorName: 'Ayesha Siddiqui',
      city: 'Karachi',
      productName: 'VELVET BLOOM',
      rating: 5,
      comment:
        'Velvet Bloom feels soft, polished, and genuinely expensive without being overpowering in Karachi humidity. The bottle presentation was gift-ready.',
      verified: true,
      createdAt: now,
    },
    {
      id: 'rev-3',
      authorName: 'Zainab Mansoor',
      city: 'Islamabad',
      productName: 'BLUSH ÉCLAT',
      rating: 5,
      comment:
        'Fresh, bright, and effortless for daily university and office wear. Ordered via Cash on Delivery and received my parcel in Islamabad within two days.',
      verified: true,
      createdAt: now,
    },
    {
      id: 'rev-4',
      authorName: 'Bilal Qureshi',
      city: 'Rawalpindi',
      productName: 'AURA REIGN',
      rating: 5,
      comment:
        'Aura Reign has that crisp cardamom and saffron opening that stands out immediately. Exceptional projection and bottle quality for PKR 4,000.',
      verified: true,
      createdAt: now,
    },
  ];

  return {
    products,
    orders: [],
    customers: [],
    users: [],
    settings,
    reviews,
    newsletterSubscribers: [],
    contactMessages: [],
    sessionSecret: crypto.randomBytes(32).toString('hex'),
  };
}

function normalizeSchema(parsed: Partial<DatabaseSchema> | null | undefined): DatabaseSchema {
  const defaults = createInitialData();
  if (!parsed || typeof parsed !== 'object') return defaults;
  return {
    products:
      Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : defaults.products,
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    customers: Array.isArray(parsed.customers) ? parsed.customers : [],
    users: Array.isArray(parsed.users) ? parsed.users : [],
    settings: parsed.settings ? { ...defaults.settings, ...parsed.settings } : defaults.settings,
    reviews:
      Array.isArray(parsed.reviews) && parsed.reviews.length > 0 ? parsed.reviews : defaults.reviews,
    newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers)
      ? parsed.newsletterSubscribers
      : [],
    contactMessages: Array.isArray(parsed.contactMessages) ? parsed.contactMessages : [],
    sessionSecret:
      typeof parsed.sessionSecret === 'string' && parsed.sessionSecret.length >= 32
        ? parsed.sessionSecret
        : defaults.sessionSecret,
  };
}

function getLocalDbPath(): string {
  return isNetlifyRuntime() ? TMP_DB_FILE : DB_FILE;
}

function readLocalFileDb(): DatabaseSchema {
  const target = getLocalDbPath();
  const dir = path.dirname(target);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(target)) {
    const initial = createInitialData();
    writeLocalFileDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(target, 'utf-8');
    return normalizeSchema(JSON.parse(raw) as Partial<DatabaseSchema>);
  } catch {
    const fallback = createInitialData();
    writeLocalFileDb(fallback);
    return fallback;
  }
}

function writeLocalFileDb(snapshot: DatabaseSchema): void {
  const target = getLocalDbPath();
  const dir = path.dirname(target);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpFile = `${target}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(snapshot, null, 2), 'utf-8');
  fs.renameSync(tmpFile, target);
}

export async function readDb(): Promise<DatabaseSchema> {
  if (isNetlifyRuntime()) {
    try {
      const blobStore = getStore({ name: BLOB_DB_STORE, consistency: 'strong' });
      const existing = (await blobStore.get(BLOB_DB_KEY, { type: 'json' })) as Partial<DatabaseSchema> | null;
      if (existing) {
        return normalizeSchema(existing);
      }
      const initial = createInitialData();
      await blobStore.setJSON(BLOB_DB_KEY, initial);
      return initial;
    } catch {
      return readLocalFileDb();
    }
  }
  return readLocalFileDb();
}

export async function updateDb(mutator: (db: DatabaseSchema) => void): Promise<DatabaseSchema> {
  const snapshot = await readDb();
  mutator(snapshot);
  if (isNetlifyRuntime()) {
    try {
      const blobStore = getStore({ name: BLOB_DB_STORE, consistency: 'strong' });
      await blobStore.setJSON(BLOB_DB_KEY, snapshot);
      return snapshot;
    } catch {
      writeLocalFileDb(snapshot);
      return snapshot;
    }
  }
  writeLocalFileDb(snapshot);
  return snapshot;
}

export async function saveMedia(fileName: string, buffer: Buffer, contentType: string): Promise<string> {
  const safeName = path.basename(fileName);
  if (isNetlifyRuntime()) {
    try {
      const mediaStore = getStore({ name: BLOB_MEDIA_STORE, consistency: 'strong' });
      const ab = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
      await mediaStore.set(safeName, ab, { metadata: { contentType } });
      return `/uploads/${safeName}`;
    } catch {
      // Fallback to /tmp in local serverless simulation
    }
  }
  const baseDir = isNetlifyRuntime() ? TMP_UPLOADS_DIR : UPLOADS_DIR;
  if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
  }
  const destPath = path.resolve(baseDir, safeName);
  if (!destPath.startsWith(baseDir + path.sep)) {
    throw new Error('Invalid upload destination.');
  }
  fs.writeFileSync(destPath, buffer);
  return `/uploads/${safeName}`;
}

function guessContentType(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

export async function readMedia(
  fileName: string,
): Promise<{ buffer: Buffer; contentType: string } | null> {
  const safeName = path.basename(fileName);
  if (!/^[a-zA-Z0-9_.\-]+$/.test(safeName)) {
    return null;
  }

  if (isNetlifyRuntime()) {
    try {
      const mediaStore = getStore({ name: BLOB_MEDIA_STORE, consistency: 'strong' });
      const result = await mediaStore.getWithMetadata(safeName, { type: 'arrayBuffer' });
      if (result) {
        const contentType =
          typeof result.metadata?.contentType === 'string'
            ? result.metadata.contentType
            : guessContentType(safeName);
        return { buffer: Buffer.from(result.data), contentType };
      }
    } catch {
      // Fallback to /tmp
    }
  }

  const baseDir = isNetlifyRuntime() ? TMP_UPLOADS_DIR : UPLOADS_DIR;
  const resolved = path.resolve(baseDir, safeName);
  if (!resolved.startsWith(baseDir + path.sep) || !fs.existsSync(resolved)) {
    return null;
  }
  return {
    buffer: fs.readFileSync(resolved),
    contentType: guessContentType(safeName),
  };
}
