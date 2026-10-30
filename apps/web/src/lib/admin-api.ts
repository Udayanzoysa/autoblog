import { apiRequest } from './api-client';
import { getToken } from './auth';

export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type PostSource = 'MANUAL' | 'AI_GENERATED';
export type UserRole = 'SUPER_ADMIN' | 'BLOGGER';
export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UserInput {
  email: string;
  name: string;
  password?: string;
  role?: UserRole;
  status?: UserStatus;
}

export interface AdminMedia {
  id: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  uploadedById: string;
  createdAt: string;
  featuredInPublishedCount: number;
}

export interface ListMediaParams {
  page?: number;
  limit?: number;
  type?: 'image' | 'document' | '';
  search?: string;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string[];
  publishedPostCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryInput {
  name: string;
  slug?: string;
  description?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  metaKeywords?: string[];
}

export interface AdminPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: PostStatus;
  source: PostSource;
  author: { id: string; name: string };
  categories: { id: string; name: string; slug: string }[];
  featuredImageId: string | null;
  featuredImageUrl: string | null;
  publishedAt: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PostInput {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  status?: PostStatus;
  categoryIds?: string[];
  /** Pass `null` to clear the featured image. */
  featuredImageId?: string | null;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string[];
}

export interface ListPostsParams {
  page?: number;
  limit?: number;
  status?: PostStatus | '';
  search?: string;
}

/** Every admin call carries the stored bearer token. */
function authed<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  return apiRequest<T>(path, { ...options, token: getToken() });
}

export async function listCategories(): Promise<AdminCategory[]> {
  const response = await authed<{ data: AdminCategory[] }>('/admin/categories');
  return response.data;
}

export async function createCategory(
  input: CategoryInput,
): Promise<AdminCategory> {
  const response = await authed<{ data: AdminCategory }>('/admin/categories', {
    method: 'POST',
    body: input,
  });
  return response.data;
}

export async function updateCategory(
  id: string,
  input: CategoryInput,
): Promise<AdminCategory> {
  const response = await authed<{ data: AdminCategory }>(
    `/admin/categories/${id}`,
    { method: 'PUT', body: input },
  );
  return response.data;
}

export function deleteCategory(id: string): Promise<void> {
  return authed<void>(`/admin/categories/${id}`, { method: 'DELETE' });
}

export function listPosts(
  params: ListPostsParams = {},
): Promise<{ data: AdminPost[]; meta: PaginationMeta }> {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.status) query.set('status', params.status);
  if (params.search) query.set('search', params.search);

  const suffix = query.toString() ? `?${query}` : '';
  return authed<{ data: AdminPost[]; meta: PaginationMeta }>(
    `/admin/posts${suffix}`,
  );
}

export async function getPost(id: string): Promise<AdminPost> {
  const response = await authed<{ data: AdminPost }>(`/admin/posts/${id}`);
  return response.data;
}

export async function createPost(input: PostInput): Promise<AdminPost> {
  const response = await authed<{ data: AdminPost }>('/admin/posts', {
    method: 'POST',
    body: input,
  });
  return response.data;
}

export async function updatePost(
  id: string,
  input: PostInput,
): Promise<AdminPost> {
  const response = await authed<{ data: AdminPost }>(`/admin/posts/${id}`, {
    method: 'PUT',
    body: input,
  });
  return response.data;
}

export async function publishPost(id: string): Promise<AdminPost> {
  const response = await authed<{ data: AdminPost }>(
    `/admin/posts/${id}/publish`,
    { method: 'PATCH' },
  );
  return response.data;
}

export async function unpublishPost(id: string): Promise<AdminPost> {
  const response = await authed<{ data: AdminPost }>(
    `/admin/posts/${id}/unpublish`,
    { method: 'PATCH' },
  );
  return response.data;
}

export function deletePost(id: string): Promise<void> {
  return authed<void>(`/admin/posts/${id}`, { method: 'DELETE' });
}

export async function listUsers(): Promise<AdminUser[]> {
  const response = await authed<{ data: AdminUser[] }>('/admin/users');
  return response.data;
}

export async function createUser(input: UserInput): Promise<AdminUser> {
  const response = await authed<{ data: AdminUser }>('/admin/users', {
    method: 'POST',
    body: input,
  });
  return response.data;
}

export async function updateUser(
  id: string,
  input: UserInput,
): Promise<AdminUser> {
  const response = await authed<{ data: AdminUser }>(`/admin/users/${id}`, {
    method: 'PUT',
    body: input,
  });
  return response.data;
}

export function deleteUser(id: string): Promise<void> {
  return authed<void>(`/admin/users/${id}`, { method: 'DELETE' });
}

export function listMedia(
  params: ListMediaParams = {},
): Promise<{ data: AdminMedia[]; meta: PaginationMeta }> {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.type) query.set('type', params.type);
  if (params.search) query.set('search', params.search);

  const suffix = query.toString() ? `?${query}` : '';
  return authed<{ data: AdminMedia[]; meta: PaginationMeta }>(
    `/admin/media${suffix}`,
  );
}

export async function uploadMedia(file: File): Promise<AdminMedia> {
  const form = new FormData();
  form.append('file', file);

  const response = await apiRequest<{ data: AdminMedia }>('/admin/media', {
    method: 'POST',
    body: form,
    token: getToken(),
    rawBody: true,
  });
  return response.data;
}

export function deleteMedia(id: string): Promise<void> {
  return authed<void>(`/admin/media/${id}`, { method: 'DELETE' });
}

export type ThemeMode = 'DARK' | 'LIGHT' | 'SYSTEM';
export type ButtonStyle = 'SOLID' | 'OUTLINE' | 'SOFT';
export type ButtonRadius = 'SHARP' | 'ROUNDED' | 'PILL';

export interface SocialLink {
  label: string;
  url: string;
}

export interface SiteSettings {
  id: string;
  siteName: string;
  tagline: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  ogImageUrl: string | null;
  logoMediaId: string | null;
  faviconMediaId: string | null;
  ogImageMediaId: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  metaKeywords: string[];
  themeMode: ThemeMode;
  accentColor: string;
  backgroundColor: string;
  surfaceColor: string;
  textColor: string;
  mutedTextColor: string;
  buttonStyle: ButtonStyle;
  buttonRadius: ButtonRadius;
  newsletterTitle: string;
  newsletterBlurb: string;
  trendingTags: string[];
  partnerTitle: string;
  partnerBody: string;
  partnerCta: string;
  partnerUrl: string;
  footerBlurb: string;
  socialLinks: SocialLink[];
  showNewsletter: boolean;
  showTrendingTags: boolean;
  showPartnerCard: boolean;
  showTrendingPosts: boolean;
  updatedAt: string;
}

export type SiteSettingsInput = Partial<
  Omit<
    SiteSettings,
    'id' | 'logoUrl' | 'faviconUrl' | 'ogImageUrl' | 'updatedAt'
  >
>;

export async function getAdminSettings(): Promise<SiteSettings> {
  const response = await authed<{ data: SiteSettings }>('/admin/settings');
  return response.data;
}

export async function updateAdminSettings(
  input: SiteSettingsInput,
): Promise<SiteSettings> {
  const response = await authed<{ data: SiteSettings }>('/admin/settings', {
    method: 'PUT',
    body: input,
  });
  return response.data;
}
