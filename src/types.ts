export type PerfumeCategory = "Men's Perfumes" | "Women's Perfumes" | "Unisex Perfumes";

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'COD' | 'Bank Transfer';

export interface FragranceNotes {
  top: string;
  middle: string;
  base: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: PerfumeCategory;
  description: string;
  price: number;
  volume: string;
  fragranceNotes: FragranceNotes;
  imageUrl: string;
  stock: number;
  featured: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  volume: string;
  imageUrl: string;
}

export interface Order {
  orderId: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryCharges: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Unpaid' | 'Awaiting Verification' | 'Paid';
  orderStatus: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: string;
  createdAt: string;
}

export interface Review {
  id: string;
  authorName: string;
  city: string;
  productName: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  announcementText: string;
  heroHeading: string;
  heroSubheading: string;
  heroBannerUrl: string;
  contactNumber: string;
  whatsappNumber: string;
  supportEmail: string;
  aboutHeading: string;
  aboutDescription: string;
  deliveryCharges: number;
  freeDeliveryThreshold: number;
  bankTransferEnabled: boolean;
  bankTransferDetails: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop'; category?: PerfumeCategory | 'All' }
  | { page: 'product'; slug: string }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'checkout' }
  | { page: 'order-confirmation'; orderId: string }
  | { page: 'admin' };
