import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { Order, OrderStatus, PerfumeCategory, Product } from '../types';
import { readDb, readMedia, saveMedia, updateDb } from './store';

interface AdminRequest extends Request {
  adminUser?: {
    id: string;
    email: string;
    name: string;
    role: 'admin';
  };
}

let fallbackSessionSecret: string | null = null;

async function getSessionSecret(): Promise<string> {
  const envSecret = (process.env.SESSION_SECRET || '').trim();
  if (envSecret) return envSecret;
  const db = await readDb();
  if (db.sessionSecret) return db.sessionSecret;
  if (!fallbackSessionSecret) {
    fallbackSessionSecret = crypto.randomBytes(32).toString('hex');
  }
  return fallbackSessionSecret;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function constantTimeCompare(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

async function signAdminToken(payload: {
  id: string;
  email: string;
  name: string;
  role: 'admin';
}): Promise<string> {
  const secret = await getSessionSecret();
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

async function verifyAdminToken(
  token: string,
): Promise<{ id: string; email: string; name: string; role: 'admin' } | null> {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const secret = await getSessionSecret();
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${body}`)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as {
      id: string;
      email: string;
      name: string;
      role: 'admin';
      exp: number;
    };
    if (!decoded.exp || decoded.exp < Date.now() || decoded.role !== 'admin') return null;
    return { id: decoded.id, email: decoded.email, name: decoded.name, role: 'admin' };
  } catch {
    return null;
  }
}

async function requireAdmin(req: AdminRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Administrator sign-in required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const verified = await verifyAdminToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.adminUser = verified;
  next();
}

function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length >= 12) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

function isValidImageUrl(url: string): boolean {
  if (url.startsWith('/src/assets/') || url.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

const VALID_CATEGORIES: PerfumeCategory[] = [
  "Men's Perfumes",
  "Women's Perfumes",
  "Unisex Perfumes",
];

const VALID_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  // Serve uploaded media files (works via Netlify Blobs or local public/uploads)
  app.get('/uploads/:filename', async (req, res) => {
    const media = await readMedia(req.params.filename);
    if (!media) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('Content-Type', media.contentType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(media.buffer);
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'scent-story' });
  });

  app.get('/api/settings', async (_req, res) => {
    const { settings } = await readDb();
    res.json(settings);
  });

  app.get('/api/products', async (req, res) => {
    const { products } = await readDb();
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const featuredOnly = req.query.featured === 'true';

    let list = products.filter((p) => p.active);
    if (category && category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (featuredOnly) {
      list = list.filter((p) => p.featured);
    }
    if (search) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.fragranceNotes.top.toLowerCase().includes(search) ||
          p.fragranceNotes.middle.toLowerCase().includes(search) ||
          p.fragranceNotes.base.toLowerCase().includes(search),
      );
    }

    res.json(list);
  });

  app.get('/api/products/:slug', async (req, res) => {
    const { products } = await readDb();
    const product = products.find(
      (p) => p.active && (p.slug === req.params.slug || p.id === req.params.slug),
    );
    if (!product) {
      res.status(404).json({ error: 'Fragrance not found.' });
      return;
    }
    res.json(product);
  });

  app.get('/api/reviews', async (_req, res) => {
    const { reviews } = await readDb();
    res.json(reviews.slice(0, 24));
  });

  app.post('/api/reviews', async (req, res) => {
    const { authorName, city, productName, rating, comment } = req.body ?? {};
    if (
      typeof authorName !== 'string' ||
      authorName.trim().length < 2 ||
      authorName.trim().length > 60 ||
      typeof city !== 'string' ||
      city.trim().length < 2 ||
      city.trim().length > 50 ||
      typeof productName !== 'string' ||
      productName.trim().length < 2 ||
      productName.trim().length > 80 ||
      typeof comment !== 'string' ||
      comment.trim().length < 10 ||
      comment.trim().length > 500
    ) {
      res.status(400).json({ error: 'Please complete all review fields with valid details.' });
      return;
    }
    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      res.status(400).json({ error: 'Rating must be between 1 and 5.' });
      return;
    }

    const review = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      authorName: authorName.trim(),
      city: city.trim(),
      productName: productName.trim(),
      rating: numericRating,
      comment: comment.trim(),
      verified: false,
      createdAt: new Date().toISOString(),
    };
    await updateDb((db) => {
      db.reviews.unshift(review);
    });
    res.status(201).json(review);
  });

  app.post('/api/newsletter', async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const db = await readDb();
    const existing = db.newsletterSubscribers.find((s) => s.email === email);
    if (existing) {
      res.json({ subscribed: true, alreadySubscribed: true, email });
      return;
    }

    const entry = {
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      email,
      createdAt: new Date().toISOString(),
    };
    await updateDb((draft) => {
      draft.newsletterSubscribers.unshift(entry);
    });
    res.status(201).json({ subscribed: true, email });
  });

  app.post('/api/contact', async (req, res) => {
    const { name, phone, email, subject, message } = req.body ?? {};
    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      name.trim().length > 80 ||
      typeof phone !== 'string' ||
      normalizePhoneDigits(phone).length < 10 ||
      typeof message !== 'string' ||
      message.trim().length < 5 ||
      message.trim().length > 1500
    ) {
      res.status(400).json({ error: 'Please fill in your name, valid phone number, and message.' });
      return;
    }

    const msg = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      phone: phone.trim().slice(0, 24),
      email: typeof email === 'string' ? email.trim().slice(0, 120) : '',
      subject:
        typeof subject === 'string' && subject.trim()
          ? subject.trim().slice(0, 120)
          : 'General Inquiry',
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };
    await updateDb((db) => {
      db.contactMessages.unshift(msg);
    });
    res.status(201).json({ received: true, id: msg.id });
  });

  // Checkout — strictly server-validated prices, stock, and totals
  app.post('/api/orders', async (req, res) => {
    const { customerName, phone, email, address, city, notes, paymentMethod, items } = req.body ?? {};

    if (typeof customerName !== 'string' || customerName.trim().length < 2 || customerName.trim().length > 100) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const phoneDigits = normalizePhoneDigits(cleanPhone);
    if (phoneDigits.length < 10 || phoneDigits.length > 13) {
      res.status(400).json({ error: 'Please provide a valid Pakistani mobile number (e.g. 03001234567).' });
      return;
    }
    const cleanEmail = typeof email === 'string' ? email.trim() : '';
    if (cleanEmail && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 120)) {
      res.status(400).json({ error: 'Please enter a valid email address or leave it blank.' });
      return;
    }
    if (typeof address !== 'string' || address.trim().length < 8 || address.trim().length > 300) {
      res.status(400).json({ error: 'Please provide your complete delivery address.' });
      return;
    }
    if (typeof city !== 'string' || city.trim().length < 2 || city.trim().length > 60) {
      res.status(400).json({ error: 'Please specify your delivery city.' });
      return;
    }
    if (!Array.isArray(items) || items.length === 0 || items.length > 25) {
      res.status(400).json({ error: 'Your shopping bag is empty or contains too many line items.' });
      return;
    }

    const dbSnapshot = await readDb();
    const chosenPayment = paymentMethod === 'Bank Transfer' ? 'Bank Transfer' : 'COD';
    if (chosenPayment === 'Bank Transfer' && !dbSnapshot.settings.bankTransferEnabled) {
      res.status(400).json({ error: 'Bank Transfer is not currently enabled. Please select Cash on Delivery.' });
      return;
    }

    const qtyByProduct = new Map<string, number>();
    for (const rawItem of items) {
      if (!rawItem || typeof rawItem.productId !== 'string') {
        res.status(400).json({ error: 'Invalid cart item payload.' });
        return;
      }
      const qty = Number(rawItem.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
        res.status(400).json({ error: 'Each item quantity must be between 1 and 20.' });
        return;
      }
      qtyByProduct.set(rawItem.productId, (qtyByProduct.get(rawItem.productId) ?? 0) + qty);
    }

    const verifiedItems: Order['items'] = [];
    let subtotal = 0;

    for (const [productId, quantity] of qtyByProduct.entries()) {
      const product = dbSnapshot.products.find((p) => p.id === productId);
      if (!product || !product.active) {
        res.status(400).json({ error: 'One of the selected fragrances is no longer available.' });
        return;
      }
      if (product.stock < quantity) {
        res.status(400).json({
          error: `Only ${product.stock} bottle(s) of ${product.name} remain in stock.`,
        });
        return;
      }
      verifiedItems.push({
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        quantity,
        volume: product.volume,
        imageUrl: product.imageUrl,
      });
      subtotal += product.price * quantity;
    }

    const deliveryCharges =
      subtotal >= dbSnapshot.settings.freeDeliveryThreshold ? 0 : dbSnapshot.settings.deliveryCharges;
    const total = subtotal + deliveryCharges;
    const now = new Date().toISOString();
    const year = new Date().getFullYear();
    const randomCode = crypto.randomBytes(2).toString('hex').toUpperCase();
    const orderId = `SS-${year}-${String(dbSnapshot.orders.length + 101)}-${randomCode}`;

    const createdOrder: Order = {
      orderId,
      customerName: customerName.trim(),
      phone: phoneDigits,
      email: cleanEmail,
      address: address.trim(),
      city: city.trim(),
      notes: typeof notes === 'string' ? notes.trim().slice(0, 400) : '',
      items: verifiedItems,
      subtotal,
      deliveryCharges,
      total,
      paymentMethod: chosenPayment,
      paymentStatus: chosenPayment === 'Bank Transfer' ? 'Awaiting Verification' : 'Unpaid',
      orderStatus: 'Pending',
      createdAt: now,
      updatedAt: now,
    };

    await updateDb((db) => {
      for (const item of verifiedItems) {
        const target = db.products.find((p) => p.id === item.productId);
        if (target) {
          target.stock = Math.max(0, target.stock - item.quantity);
          target.updatedAt = now;
        }
      }
      db.orders.unshift(createdOrder);

      const existingCustomer = db.customers.find((c) => c.phone === phoneDigits);
      if (existingCustomer) {
        existingCustomer.name = createdOrder.customerName;
        existingCustomer.email = cleanEmail || existingCustomer.email;
        existingCustomer.city = createdOrder.city;
        existingCustomer.address = createdOrder.address;
        existingCustomer.totalOrders += 1;
        existingCustomer.totalSpent += total;
        existingCustomer.lastOrderAt = now;
      } else {
        db.customers.unshift({
          id: `cust-${crypto.randomUUID().slice(0, 8)}`,
          name: createdOrder.customerName,
          phone: phoneDigits,
          email: cleanEmail,
          city: createdOrder.city,
          address: createdOrder.address,
          totalOrders: 1,
          totalSpent: total,
          lastOrderAt: now,
          createdAt: now,
        });
      }
    });

    res.status(201).json(createdOrder);
  });

  app.get('/api/orders/:orderId', async (req, res) => {
    const phoneParam = typeof req.query.phone === 'string' ? normalizePhoneDigits(req.query.phone) : '';
    const db = await readDb();
    const order = db.orders.find((o) => o.orderId === req.params.orderId);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    if (!phoneParam || normalizePhoneDigits(order.phone) !== phoneParam) {
      res.status(403).json({ error: 'Phone verification required to view order receipt.' });
      return;
    }
    res.json(order);
  });

  // Admin Auth Routes
  app.get('/api/admin/auth-status', async (_req, res) => {
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    const { users } = await readDb();
    if (envPass) {
      res.json({ mode: 'env', hasAdmin: true });
      return;
    }
    res.json({
      mode: users.length > 0 ? 'claimed' : 'bootstrap',
      hasAdmin: users.length > 0,
    });
  });

  app.post('/api/admin/bootstrap', async (req, res) => {
    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPass) {
      res.status(409).json({ error: 'Admin password is already configured via environment variables.' });
      return;
    }
    const existingDb = await readDb();
    if (existingDb.users.length > 0) {
      res.status(409).json({ error: 'An administrator account has already been claimed.' });
      return;
    }
    const { email, name, password } = req.body ?? {};
    if (
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== 'string' ||
      password.length < 8 ||
      password.length > 100
    ) {
      res.status(400).json({ error: 'Provide a valid admin email and a password of at least 8 characters.' });
      return;
    }

    const adminUser = {
      id: `admin-${crypto.randomUUID().slice(0, 8)}`,
      email: email.trim().toLowerCase(),
      name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 60) : 'SCENT STORY Admin',
      role: 'admin' as const,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    await updateDb((db) => {
      db.users.push(adminUser);
    });

    const token = await signAdminToken({
      id: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: 'admin',
    });

    res.status(201).json({
      token,
      user: { id: adminUser.id, email: adminUser.email, name: adminUser.name, role: 'admin' },
    });
  });

  app.post('/api/admin/login', async (req, res) => {
    const { email, password } = req.body ?? {};
    if (typeof password !== 'string' || !password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPass = (process.env.ADMIN_PASSWORD || '').trim();
    if (envPass) {
      if (!constantTimeCompare(password, envPass)) {
        res.status(401).json({ error: 'Invalid administrator credentials.' });
        return;
      }
      const user = {
        id: 'admin-env',
        email: typeof email === 'string' && email.trim() ? email.trim().toLowerCase() : 'admin@scentstory.pk',
        name: 'SCENT STORY Administrator',
        role: 'admin' as const,
      };
      res.json({ token: await signAdminToken(user), user });
      return;
    }

    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const db = await readDb();
    const admin = db.users.find((u) => !cleanEmail || u.email === cleanEmail);
    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      res.status(401).json({ error: 'Invalid administrator email or password.' });
      return;
    }

    const user = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: 'admin' as const,
    };
    res.json({ token: await signAdminToken(user), user });
  });

  app.get('/api/admin/me', requireAdmin, (req: AdminRequest, res) => {
    res.json({ user: req.adminUser });
  });

  app.get('/api/admin/dashboard', requireAdmin, async (_req, res) => {
    const db = await readDb();
    const totalOrders = db.orders.length;
    const totalRevenue = db.orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const pendingOrders = db.orders.filter(
      (o) => o.orderStatus === 'Pending' || o.orderStatus === 'Confirmed' || o.orderStatus === 'Processing',
    ).length;
    const completedOrders = db.orders.filter((o) => o.orderStatus === 'Delivered').length;

    res.json({
      stats: {
        totalOrders,
        totalRevenue,
        totalProducts: db.products.length,
        pendingOrders,
        completedOrders,
        totalCustomers: db.customers.length,
        totalSubscribers: db.newsletterSubscribers.length,
      },
      recentOrders: db.orders.slice(0, 8),
    });
  });

  app.get('/api/admin/products', requireAdmin, async (_req, res) => {
    const db = await readDb();
    res.json(db.products);
  });

  app.post('/api/admin/products', requireAdmin, async (req, res) => {
    const {
      name,
      category,
      description,
      price,
      volume,
      fragranceNotes,
      imageUrl,
      stock,
      featured,
      active,
    } = req.body ?? {};

    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      res.status(400).json({ error: 'Product name must be between 2 and 80 characters.' });
      return;
    }
    if (!VALID_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Invalid fragrance category.' });
      return;
    }
    if (typeof description !== 'string' || description.trim().length < 10 || description.trim().length > 1000) {
      res.status(400).json({ error: 'Description must be between 10 and 1000 characters.' });
      return;
    }
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 100 || numericPrice > 250000) {
      res.status(400).json({ error: 'Price must be a valid PKR amount.' });
      return;
    }
    const numericStock = Number(stock ?? 0);
    if (!Number.isInteger(numericStock) || numericStock < 0 || numericStock > 10000) {
      res.status(400).json({ error: 'Stock must be a whole number >= 0.' });
      return;
    }
    if (typeof imageUrl !== 'string' || !isValidImageUrl(imageUrl.trim())) {
      res.status(400).json({ error: 'Please provide a valid image URL or uploaded image.' });
      return;
    }

    const dbSnapshot = await readDb();
    const now = new Date().toISOString();
    const baseSlug = slugify(name.trim());
    const existingSlugs = new Set(dbSnapshot.products.map((p) => p.slug));
    const uniqueSlug = existingSlugs.has(baseSlug) ? `${baseSlug}-${crypto.randomBytes(2).toString('hex')}` : baseSlug;

    const newProduct: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      slug: uniqueSlug,
      category,
      description: description.trim(),
      price: Math.round(numericPrice),
      volume: typeof volume === 'string' && volume.trim() ? volume.trim().slice(0, 30) : '50ml',
      fragranceNotes: {
        top: String(fragranceNotes?.top || '').trim().slice(0, 140),
        middle: String(fragranceNotes?.middle || '').trim().slice(0, 140),
        base: String(fragranceNotes?.base || '').trim().slice(0, 140),
      },
      imageUrl: imageUrl.trim(),
      stock: numericStock,
      featured: Boolean(featured),
      active: active !== false,
      createdAt: now,
      updatedAt: now,
    };

    await updateDb((db) => {
      db.products.unshift(newProduct);
    });
    res.status(201).json(newProduct);
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const dbSnapshot = await readDb();
    const existing = dbSnapshot.products.find((p) => p.id === id);
    if (!existing) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const {
      name,
      category,
      description,
      price,
      volume,
      fragranceNotes,
      imageUrl,
      stock,
      featured,
      active,
    } = req.body ?? {};

    if (name !== undefined && (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80)) {
      res.status(400).json({ error: 'Invalid product name.' });
      return;
    }
    if (category !== undefined && !VALID_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Invalid fragrance category.' });
      return;
    }
    if (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 100)) {
      res.status(400).json({ error: 'Invalid PKR price.' });
      return;
    }
    if (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0)) {
      res.status(400).json({ error: 'Invalid stock count.' });
      return;
    }
    if (imageUrl !== undefined && (typeof imageUrl !== 'string' || !isValidImageUrl(imageUrl.trim()))) {
      res.status(400).json({ error: 'Invalid image URL.' });
      return;
    }

    let updatedProduct: Product | null = null;
    await updateDb((db) => {
      const target = db.products.find((p) => p.id === id);
      if (!target) return;
      if (typeof name === 'string') target.name = name.trim();
      if (category) target.category = category;
      if (typeof description === 'string' && description.trim()) target.description = description.trim();
      if (price !== undefined) target.price = Math.round(Number(price));
      if (typeof volume === 'string' && volume.trim()) target.volume = volume.trim().slice(0, 30);
      if (fragranceNotes) {
        target.fragranceNotes = {
          top: String(fragranceNotes.top ?? target.fragranceNotes.top).trim().slice(0, 140),
          middle: String(fragranceNotes.middle ?? target.fragranceNotes.middle).trim().slice(0, 140),
          base: String(fragranceNotes.base ?? target.fragranceNotes.base).trim().slice(0, 140),
        };
      }
      if (typeof imageUrl === 'string') target.imageUrl = imageUrl.trim();
      if (stock !== undefined) target.stock = Number(stock);
      if (featured !== undefined) target.featured = Boolean(featured);
      if (active !== undefined) target.active = Boolean(active);
      target.updatedAt = new Date().toISOString();
      updatedProduct = target;
    });

    res.json(updatedProduct);
  });

  app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const dbSnapshot = await readDb();
    const exists = dbSnapshot.products.some((p) => p.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    await updateDb((db) => {
      db.products = db.products.filter((p) => p.id !== id);
    });
    res.json({ deleted: true, id });
  });

  app.post('/api/admin/upload', requireAdmin, async (req, res) => {
    const { dataUrl } = req.body ?? {};
    if (typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Image dataUrl is required.' });
      return;
    }
    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPG, or WebP images are supported.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const contentType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 3MB.' });
      return;
    }

    const fileName = `scent-${crypto.randomUUID()}.${ext}`;
    const url = await saveMedia(fileName, buffer, contentType);
    res.status(201).json({ url });
  });

  app.get('/api/admin/orders', requireAdmin, async (req, res) => {
    const db = await readDb();
    let list = db.orders;
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    const fromDate = typeof req.query.from === 'string' ? req.query.from : '';
    const toDate = typeof req.query.to === 'string' ? req.query.to : '';

    if (search) {
      list = list.filter(
        (o) =>
          o.orderId.toLowerCase().includes(search) ||
          o.customerName.toLowerCase().includes(search) ||
          o.phone.toLowerCase().includes(search) ||
          o.city.toLowerCase().includes(search),
      );
    }
    if (status && status !== 'All') {
      list = list.filter((o) => o.orderStatus === status);
    }
    if (fromDate) {
      const fromTs = new Date(fromDate).getTime();
      if (!Number.isNaN(fromTs)) {
        list = list.filter((o) => new Date(o.createdAt).getTime() >= fromTs);
      }
    }
    if (toDate) {
      const toTs = new Date(toDate).getTime() + 86400000;
      if (!Number.isNaN(toTs)) {
        list = list.filter((o) => new Date(o.createdAt).getTime() <= toTs);
      }
    }

    res.json(list);
  });

  app.patch('/api/admin/orders/:orderId', requireAdmin, async (req, res) => {
    const { orderStatus, paymentStatus } = req.body ?? {};
    if (orderStatus !== undefined && !VALID_STATUSES.includes(orderStatus)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const dbSnapshot = await readDb();
    const existing = dbSnapshot.orders.find((o) => o.orderId === req.params.orderId);
    if (!existing) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    let updated: Order | null = null;
    await updateDb((db) => {
      const target = db.orders.find((o) => o.orderId === req.params.orderId);
      if (!target) return;
      if (orderStatus) target.orderStatus = orderStatus;
      if (paymentStatus && ['Unpaid', 'Awaiting Verification', 'Paid'].includes(paymentStatus)) {
        target.paymentStatus = paymentStatus;
      }
      target.updatedAt = new Date().toISOString();
      updated = target;
    });
    res.json(updated);
  });

  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    if (body.heroBannerUrl && !isValidImageUrl(String(body.heroBannerUrl).trim())) {
      res.status(400).json({ error: 'Invalid hero banner URL.' });
      return;
    }
    const deliveryCharges =
      body.deliveryCharges !== undefined ? Math.max(0, Math.round(Number(body.deliveryCharges))) : undefined;
    const freeDeliveryThreshold =
      body.freeDeliveryThreshold !== undefined
        ? Math.max(0, Math.round(Number(body.freeDeliveryThreshold)))
        : undefined;

    if (deliveryCharges !== undefined && Number.isNaN(deliveryCharges)) {
      res.status(400).json({ error: 'Invalid delivery charges amount.' });
      return;
    }

    const updatedDb = await updateDb((db) => {
      const s = db.settings;
      if (typeof body.tagline === 'string') s.tagline = body.tagline.trim().slice(0, 140);
      if (typeof body.announcementText === 'string')
        s.announcementText = body.announcementText.trim().slice(0, 180);
      if (typeof body.heroHeading === 'string') s.heroHeading = body.heroHeading.trim().slice(0, 120);
      if (typeof body.heroSubheading === 'string') s.heroSubheading = body.heroSubheading.trim().slice(0, 320);
      if (typeof body.heroBannerUrl === 'string' && body.heroBannerUrl.trim())
        s.heroBannerUrl = body.heroBannerUrl.trim();
      if (typeof body.contactNumber === 'string') s.contactNumber = body.contactNumber.trim().slice(0, 30);
      if (typeof body.whatsappNumber === 'string') s.whatsappNumber = body.whatsappNumber.trim().slice(0, 30);
      if (typeof body.supportEmail === 'string') s.supportEmail = body.supportEmail.trim().slice(0, 100);
      if (typeof body.aboutHeading === 'string') s.aboutHeading = body.aboutHeading.trim().slice(0, 140);
      if (typeof body.aboutDescription === 'string') s.aboutDescription = body.aboutDescription.trim().slice(0, 1200);
      if (deliveryCharges !== undefined) s.deliveryCharges = deliveryCharges;
      if (freeDeliveryThreshold !== undefined) s.freeDeliveryThreshold = freeDeliveryThreshold;
      if (typeof body.bankTransferEnabled === 'boolean') s.bankTransferEnabled = body.bankTransferEnabled;
      if (typeof body.bankTransferDetails === 'string')
        s.bankTransferDetails = body.bankTransferDetails.trim().slice(0, 500);
      if (typeof body.instagramUrl === 'string') s.instagramUrl = body.instagramUrl.trim().slice(0, 200);
      if (typeof body.facebookUrl === 'string') s.facebookUrl = body.facebookUrl.trim().slice(0, 200);
      if (typeof body.tiktokUrl === 'string') s.tiktokUrl = body.tiktokUrl.trim().slice(0, 200);
      s.updatedAt = new Date().toISOString();
    });

    res.json(updatedDb.settings);
  });

  app.get('/api/admin/customers', requireAdmin, async (_req, res) => {
    const db = await readDb();
    res.json(db.customers);
  });

  app.get('/api/admin/subscribers', requireAdmin, async (_req, res) => {
    const db = await readDb();
    res.json(db.newsletterSubscribers);
  });

  app.get('/api/admin/messages', requireAdmin, async (_req, res) => {
    const db = await readDb();
    res.json(db.contactMessages);
  });

  return app;
}
