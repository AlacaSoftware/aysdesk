import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  ConnectionAuthMethod,
  ConnectionHistoryEntry,
  HostOrgConsent,
} from '@aysdesk/shared';

export type ProUserRole = 'owner' | 'superadmin' | 'admin' | 'agent';

export interface ProUserPermissions {
  canUseSavedPassword: boolean;
  canViewSavedPasswords: boolean;
  canConnectServices: boolean;
  canManageLinks: boolean;
  canCreateServiceLinks: boolean;
  canManageDevices: boolean;
  canViewLogs: boolean;
  canManageTeam: boolean;
  canManagePermissions: boolean;
  canManageIntegration: boolean;
}

export const ALL_TRUE_PERMISSIONS: ProUserPermissions = {
  canUseSavedPassword: true,
  canViewSavedPasswords: true,
  canConnectServices: true,
  canManageLinks: true,
  canCreateServiceLinks: true,
  canManageDevices: true,
  canViewLogs: true,
  canManageTeam: true,
  canManagePermissions: true,
  canManageIntegration: true,
};

export const AGENT_DEFAULT_PERMISSIONS: ProUserPermissions = {
  canUseSavedPassword: false,
  canViewSavedPasswords: false,
  canConnectServices: false,
  canManageLinks: false,
  canCreateServiceLinks: false,
  canManageDevices: false,
  canViewLogs: false,
  canManageTeam: false,
  canManagePermissions: false,
  canManageIntegration: false,
};

export function isSuperAdminRole(role: ProUserRole): boolean {
  return role === 'owner' || role === 'superadmin';
}

export function resolveUserPermissions(user: Pick<ProUser, 'role' | 'canUseSavedPassword' | 'permissions'>): ProUserPermissions {
  if (isSuperAdminRole(user.role)) {
    return { ...ALL_TRUE_PERMISSIONS };
  }
  if (user.role === 'admin') {
    const merged: ProUserPermissions = {
      ...ALL_TRUE_PERMISSIONS,
      ...(user.permissions || {}),
    };
    if (user.permissions?.canUseSavedPassword === undefined && user.canUseSavedPassword !== undefined) {
      merged.canUseSavedPassword = Boolean(user.canUseSavedPassword);
    }
    return merged;
  }
  const merged: ProUserPermissions = {
    ...AGENT_DEFAULT_PERMISSIONS,
    ...(user.permissions || {}),
  };
  if (user.permissions?.canUseSavedPassword === undefined) {
    merged.canUseSavedPassword = Boolean(user.canUseSavedPassword);
  }
  return merged;
}

export interface ProOrganization {
  id: string;
  name: string;
  slug: string;
  phone?: string;
  acceptedTermsAt?: string;
  apiKey: string;
  webhookUrl: string;
  webhookSecret: string;
  createdAt: string;
}

export interface ProUser {
  id: string;
  organizationId: string;
  email: string;
  fullName: string;
  phone?: string;
  role: ProUserRole;
  passwordHash: string;
  isActive: boolean;
  tokenVersion: number;
  allowedFolderIds?: string[];
  allowedDeviceIds?: string[];
  canUseSavedPassword?: boolean;
  permissions?: Partial<ProUserPermissions>;
  createdAt: string;
  lastLoginAt?: string;
}

export interface ProFolder {
  id: string;
  organizationId: string;
  parentId?: string | null;
  name: string;
  externalId?: string;
  externalCode?: string;
  createdAt: string;
}

export interface ProDevice {
  id: string;
  organizationId: string;
  folderId: string;
  aysDeskId: string;
  machineAlias: string;
  machineName?: string;
  windowsUser?: string;
  appVersion?: string;
  encryptedPassword?: string;
  notes?: string;
  isService?: boolean;
  lastEnrolledAt?: string;
  lastConnectedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProEnrollLink {
  code: string;
  organizationId: string;
  folderId: string;
  customerName: string;
  machineAlias: string;
  installType?: 'exe' | 'service';
  presetPasswordEncrypted?: string;
  callbackUrl?: string;
  callbackSecret?: string;
  expiresAt: string;
  usedAt?: string;
  enrolledAysDeskId?: string;
  createdAt: string;
}

interface ProDatabase {
  setupCompleted?: boolean;
  organizations: ProOrganization[];
  users: ProUser[];
  folders: ProFolder[];
  devices: ProDevice[];
  enrollLinks: ProEnrollLink[];
  connectionLogs: ConnectionHistoryEntry[];
  hostConsents: HostOrgConsent[];
}

export interface ProTokenPayload {
  sub: string;
  orgId: string;
  role: ProUserRole;
  tv: number;
  exp: number;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function dataDir(): string {
  const dir = path.resolve(process.cwd(), 'data');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function dbPath(): string {
  return path.join(dataDir(), 'aysdesk-pro.json');
}

function masterKeyPath(): string {
  return path.join(dataDir(), '.pro-master.key');
}

let cachedMasterKey: Buffer | null = null;

function getMasterKey(): Buffer {
  if (cachedMasterKey) return cachedMasterKey;
  const envSecret = (process.env.AYSDESK_DATA_SECRET || '').trim();
  if (envSecret) {
    cachedMasterKey = crypto.createHash('sha256').update(envSecret).digest();
    return cachedMasterKey;
  }
  const kp = masterKeyPath();
  if (fs.existsSync(kp)) {
    const hex = fs.readFileSync(kp, 'utf-8').trim();
    if (hex.length === 64) {
      cachedMasterKey = Buffer.from(hex, 'hex');
      return cachedMasterKey;
    }
  }
  const generated = crypto.randomBytes(32);
  fs.writeFileSync(kp, generated.toString('hex'), { mode: 0o600 });
  cachedMasterKey = generated;
  return cachedMasterKey;
}

export function encryptSecret(plainText?: string | null): string | undefined {
  if (!plainText || !plainText.trim()) return undefined;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getMasterKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plainText.trim(), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export function decryptSecret(cipherText?: string | null): string | undefined {
  if (!cipherText) return undefined;
  try {
    const raw = Buffer.from(cipherText, 'base64');
    if (raw.length < 28) return undefined;
    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const data = raw.subarray(28);
    const decipher = crypto.createDecipheriv('aes-256-gcm', getMasterKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch {
    return undefined;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hex] = storedHash.split(':');
  if (!salt || !hex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function signProToken(user: ProUser, ttlSeconds = 60 * 60 * 24 * 7): string {
  const payload: ProTokenPayload = {
    sub: user.id,
    orgId: user.organizationId,
    role: user.role,
    tv: user.tokenVersion,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getMasterKey()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifyProToken(token: string): ProTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac('sha256', getMasterKey()).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as ProTokenPayload;
    if (!payload.sub || !payload.orgId || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function normalizeAysId(raw: string): string {
  return (raw || '').replace(/\D/g, '');
}

function generateCode(len = 8): string {
  const bytes = crypto.randomBytes(len);
  let out = '';
  for (let i = 0; i < len; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

function slugify(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'org';
}

let dbCache: ProDatabase | null = null;

function loadDb(): ProDatabase {
  if (dbCache) return dbCache;
  const p = dbPath();
  if (fs.existsSync(p)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(p, 'utf-8')) as Partial<ProDatabase>;
      dbCache = {
        setupCompleted: Boolean(parsed.setupCompleted),
        organizations: Array.isArray(parsed.organizations) ? parsed.organizations : [],
        users: Array.isArray(parsed.users) ? parsed.users : [],
        folders: Array.isArray(parsed.folders) ? parsed.folders : [],
        devices: Array.isArray(parsed.devices) ? parsed.devices : [],
        enrollLinks: Array.isArray(parsed.enrollLinks) ? parsed.enrollLinks : [],
        connectionLogs: Array.isArray(parsed.connectionLogs) ? parsed.connectionLogs : [],
        hostConsents: Array.isArray(parsed.hostConsents) ? parsed.hostConsents : [],
      };
      return dbCache;
    } catch {
      // fall through to empty db
    }
  }
  dbCache = {
    organizations: [],
    users: [],
    folders: [],
    devices: [],
    enrollLinks: [],
    connectionLogs: [],
    hostConsents: [],
  };
  return dbCache;
}

function saveDb(): void {
  if (!dbCache) return;
  const p = dbPath();
  const tmp = `${p}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(dbCache, null, 2), 'utf-8');
  fs.renameSync(tmp, p);
}

export function ensureBootstrapOrganization(): {
  organization: ProOrganization;
  createdBootstrap: boolean;
} {
  const db = loadDb();
  if (db.organizations.length > 0) {
    return { organization: db.organizations[0], createdBootstrap: false };
  }

  const orgName = (process.env.AYSDESK_BOOTSTRAP_ORG || 'AYS Yazılım').trim();
  const ownerEmail = (process.env.AYSDESK_BOOTSTRAP_EMAIL || 'admin@aysdesk.local').trim().toLowerCase();
  const envPass = (process.env.AYSDESK_BOOTSTRAP_PASSWORD || '').trim();
  const ownerPass = envPass || crypto.randomBytes(12).toString('base64url');

  const apiKey = (process.env.AYSDESK_INTEGRATION_KEY || '').trim() || `ays_${crypto.randomBytes(24).toString('hex')}`;
  const webhookSecret = crypto.randomBytes(24).toString('hex');

  const org: ProOrganization = {
    id: crypto.randomUUID(),
    name: orgName,
    slug: slugify(orgName),
    apiKey,
    webhookUrl: '',
    webhookSecret,
    createdAt: new Date().toISOString(),
  };

  const owner: ProUser = {
    id: crypto.randomUUID(),
    organizationId: org.id,
    email: ownerEmail,
    fullName: 'Administrator',
    role: 'owner',
    passwordHash: hashPassword(ownerPass),
    isActive: true,
    tokenVersion: 1,
    createdAt: new Date().toISOString(),
  };

  db.organizations.push(org);
  db.users.push(owner);
  saveDb();

  if (!envPass) {
    try {
      const credFile = path.join(dataDir(), 'bootstrap-owner.txt');
      fs.writeFileSync(
        credFile,
        `Organization: ${org.name}\nEmail: ${ownerEmail}\nPassword: ${ownerPass}\n`,
        { encoding: 'utf-8', mode: 0o600 },
      );
    } catch {
      // ignore
    }
  }

  return { organization: org, createdBootstrap: true };
}

export function findOrganizationByApiKey(apiKey: string): ProOrganization | null {
  const key = (apiKey || '').trim();
  if (!key) return null;
  const db = loadDb();
  const keyBuf = Buffer.from(key);
  for (const org of db.organizations) {
    const orgBuf = Buffer.from(org.apiKey);
    if (orgBuf.length === keyBuf.length && crypto.timingSafeEqual(orgBuf, keyBuf)) {
      return org;
    }
  }
  return null;
}

export function getOrganizationById(orgId: string): ProOrganization | null {
  return loadDb().organizations.find((o) => o.id === orgId) || null;
}

export function updateOrganizationIntegration(
  orgId: string,
  patch: { name?: string; webhookUrl?: string; webhookSecret?: string; rotateApiKey?: boolean },
): ProOrganization | null {
  const db = loadDb();
  const org = db.organizations.find((o) => o.id === orgId);
  if (!org) return null;
  if (typeof patch.name === 'string' && patch.name.trim()) {
    org.name = patch.name.trim();
    org.slug = slugify(org.name);
  }
  if (typeof patch.webhookUrl === 'string') {
    org.webhookUrl = patch.webhookUrl.trim();
  }
  if (typeof patch.webhookSecret === 'string' && patch.webhookSecret.trim()) {
    org.webhookSecret = patch.webhookSecret.trim();
  }
  if (patch.rotateApiKey) {
    org.apiKey = `ays_${crypto.randomBytes(24).toString('hex')}`;
  }
  saveDb();
  return org;
}

export function isProSetupPending(): boolean {
  const db = loadDb();
  if (db.setupCompleted) return false;
  if (db.users.some((u) => Boolean(u.lastLoginAt))) return false;
  return true;
}

export function registerProOrganization(input: {
  organizationName: string;
  fullName: string;
  phone?: string;
  email: string;
  password: string;
  acceptedTerms?: boolean;
}): { user: ProUser; organization: ProOrganization } {
  const db = loadDb();
  const email = input.email.trim().toLowerCase();
  const orgName = input.organizationName.trim();
  const fullName = input.fullName.trim() || email;
  const phone = (input.phone || '').trim();
  if (!orgName || orgName.length < 2) {
    throw new Error('Organizasyon adı en az 2 karakter olmalıdır.');
  }
  if (!email || !email.includes('@')) {
    throw new Error('Geçerli bir e-posta adresi girin.');
  }
  if (!input.password || input.password.length < 6) {
    throw new Error('Şifre en az 6 karakter olmalıdır.');
  }
  if (db.users.some((u) => u.email === email)) {
    throw new Error('Bu e-posta adresi zaten bir organizasyona kayıtlıdır. Bir e-posta yalnızca tek bir organizasyonda kullanılabilir.');
  }

  const nowIso = new Date().toISOString();
  const org: ProOrganization = {
    id: crypto.randomUUID(),
    name: orgName,
    slug: `${slugify(orgName)}-${crypto.randomBytes(2).toString('hex')}`,
    phone: phone || undefined,
    acceptedTermsAt: input.acceptedTerms ? nowIso : undefined,
    apiKey: `ays_${crypto.randomBytes(24).toString('hex')}`,
    webhookUrl: '',
    webhookSecret: crypto.randomBytes(24).toString('hex'),
    createdAt: nowIso,
  };

  const owner: ProUser = {
    id: crypto.randomUUID(),
    organizationId: org.id,
    email,
    fullName,
    phone: phone || undefined,
    role: 'owner',
    passwordHash: hashPassword(input.password),
    isActive: true,
    tokenVersion: 1,
    createdAt: nowIso,
    lastLoginAt: nowIso,
  };

  const defaultFolder: ProFolder = {
    id: crypto.randomUUID(),
    organizationId: org.id,
    parentId: null,
    name: 'Genel',
    createdAt: new Date().toISOString(),
  };

  db.organizations.push(org);
  db.users.push(owner);
  db.folders.push(defaultFolder);
  db.setupCompleted = true;
  saveDb();
  return { user: owner, organization: org };
}

export function completeInitialProSetup(input: {
  organizationName: string;
  fullName: string;
  email: string;
  password: string;
}): { user: ProUser; organization: ProOrganization } {
  if (!isProSetupPending()) {
    throw new Error('İlk kurulum zaten tamamlandı.');
  }
  const db = loadDb();
  const orgName = input.organizationName.trim() || 'AYS Yazılım';
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim() || email;

  let org = db.organizations[0];
  if (!org) {
    org = {
      id: crypto.randomUUID(),
      name: orgName,
      slug: slugify(orgName),
      apiKey: (process.env.AYSDESK_INTEGRATION_KEY || '').trim() || `ays_${crypto.randomBytes(24).toString('hex')}`,
      webhookUrl: '',
      webhookSecret: crypto.randomBytes(24).toString('hex'),
      createdAt: new Date().toISOString(),
    };
    db.organizations.push(org);
  } else {
    org.name = orgName;
    org.slug = slugify(orgName);
  }

  let owner = db.users.find((u) => u.organizationId === org.id && u.role === 'owner');
  if (!owner) {
    owner = {
      id: crypto.randomUUID(),
      organizationId: org.id,
      email,
      fullName,
      role: 'owner',
      passwordHash: hashPassword(input.password),
      isActive: true,
      tokenVersion: 1,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };
    db.users.push(owner);
  } else {
    owner.email = email;
    owner.fullName = fullName;
    owner.passwordHash = hashPassword(input.password);
    owner.isActive = true;
    owner.tokenVersion += 1;
    owner.lastLoginAt = new Date().toISOString();
  }

  db.setupCompleted = true;
  saveDb();

  const credFile = path.join(dataDir(), 'bootstrap-owner.txt');
  if (fs.existsSync(credFile)) {
    try {
      fs.unlinkSync(credFile);
    } catch {
      // ignore
    }
  }

  return { user: owner, organization: org };
}

export function authenticateProUser(email: string, password: string): { user: ProUser; organization: ProOrganization } | null {
  const db = loadDb();
  const normalized = (email || '').trim().toLowerCase();
  const user = db.users.find((u) => u.email === normalized && u.isActive);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  const org = db.organizations.find((o) => o.id === user.organizationId);
  if (!org) return null;
  user.lastLoginAt = new Date().toISOString();
  saveDb();
  return { user, organization: org };
}

export function getActiveProUserFromToken(token: string): { user: ProUser; organization: ProOrganization } | null {
  const payload = verifyProToken(token);
  if (!payload) return null;
  const db = loadDb();
  const user = db.users.find(
    (u) => u.id === payload.sub && u.organizationId === payload.orgId && u.isActive && u.tokenVersion === payload.tv,
  );
  if (!user) return null;
  const org = db.organizations.find((o) => o.id === user.organizationId);
  if (!org) return null;
  return { user, organization: org };
}

export function listOrganizationUsers(orgId: string): ProUser[] {
  return loadDb().users.filter((u) => u.organizationId === orgId);
}

export function createOrganizationUser(input: {
  organizationId: string;
  email: string;
  fullName: string;
  password: string;
  role: ProUserRole;
  allowedFolderIds?: string[];
  allowedDeviceIds?: string[];
  canUseSavedPassword?: boolean;
  permissions?: Partial<ProUserPermissions>;
}): ProUser {
  const db = loadDb();
  const email = input.email.trim().toLowerCase();
  if (db.users.some((u) => u.email === email)) {
    throw new Error('Bu e-posta adresi zaten bir organizasyona kayıtlıdır. Bir e-posta yalnızca tek bir organizasyonda kullanılabilir.');
  }
  const resolvedRole: ProUserRole = input.role === 'owner' ? 'admin' : input.role;
  const basePerms: ProUserPermissions =
    resolvedRole === 'superadmin'
      ? { ...ALL_TRUE_PERMISSIONS }
      : resolvedRole === 'admin'
        ? { ...ALL_TRUE_PERMISSIONS, ...(input.permissions || {}) }
        : {
            ...AGENT_DEFAULT_PERMISSIONS,
            ...(input.permissions || {}),
            canUseSavedPassword: input.permissions?.canUseSavedPassword ?? Boolean(input.canUseSavedPassword),
          };
  const user: ProUser = {
    id: crypto.randomUUID(),
    organizationId: input.organizationId,
    email,
    fullName: input.fullName.trim() || email,
    role: resolvedRole,
    passwordHash: hashPassword(input.password),
    isActive: true,
    tokenVersion: 1,
    allowedFolderIds: Array.isArray(input.allowedFolderIds) ? Array.from(new Set(input.allowedFolderIds)) : [],
    allowedDeviceIds: Array.isArray(input.allowedDeviceIds) ? Array.from(new Set(input.allowedDeviceIds)) : [],
    canUseSavedPassword: basePerms.canUseSavedPassword,
    permissions: basePerms,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  saveDb();
  return user;
}

export function updateOrganizationUser(
  orgId: string,
  userId: string,
  patch: {
    fullName?: string;
    role?: ProUserRole;
    isActive?: boolean;
    password?: string;
    allowedFolderIds?: string[];
    allowedDeviceIds?: string[];
    canUseSavedPassword?: boolean;
    permissions?: Partial<ProUserPermissions>;
  },
): ProUser | null {
  const db = loadDb();
  const user = db.users.find((u) => u.id === userId && u.organizationId === orgId);
  if (!user) return null;
  if (typeof patch.fullName === 'string' && patch.fullName.trim()) {
    user.fullName = patch.fullName.trim();
  }
  if (patch.role && user.role !== 'owner') {
    user.role = patch.role === 'owner' ? 'admin' : patch.role;
  }
  if (typeof patch.isActive === 'boolean' && !isSuperAdminRole(user.role)) {
    user.isActive = patch.isActive;
    if (!patch.isActive) user.tokenVersion += 1;
  }
  if (typeof patch.password === 'string' && patch.password.length >= 6) {
    user.passwordHash = hashPassword(patch.password);
    user.tokenVersion += 1;
  }
  if (Array.isArray(patch.allowedFolderIds) && user.role === 'agent') {
    user.allowedFolderIds = Array.from(new Set(patch.allowedFolderIds));
  }
  if (Array.isArray(patch.allowedDeviceIds) && user.role === 'agent') {
    user.allowedDeviceIds = Array.from(new Set(patch.allowedDeviceIds));
  }
  if (!isSuperAdminRole(user.role)) {
    const currentPerms = resolveUserPermissions(user);
    if (patch.permissions && typeof patch.permissions === 'object') {
      const nextPerms: ProUserPermissions = { ...currentPerms };
      for (const k of Object.keys(ALL_TRUE_PERMISSIONS) as (keyof ProUserPermissions)[]) {
        if (typeof patch.permissions[k] === 'boolean') {
          nextPerms[k] = patch.permissions[k] as boolean;
        }
      }
      user.permissions = nextPerms;
      user.canUseSavedPassword = nextPerms.canUseSavedPassword;
    } else if (typeof patch.canUseSavedPassword === 'boolean') {
      const nextPerms: ProUserPermissions = {
        ...currentPerms,
        canUseSavedPassword: patch.canUseSavedPassword,
      };
      user.permissions = nextPerms;
      user.canUseSavedPassword = patch.canUseSavedPassword;
    }
  }
  saveDb();
  return user;
}

export function canUserAccessDevice(
  user: ProUser,
  device: Pick<ProDevice, 'id' | 'folderId'>,
  orgFolders: ProFolder[],
): boolean {
  if (user.role === 'owner' || user.role === 'superadmin' || user.role === 'admin') return true;
  const devSet = new Set(user.allowedDeviceIds || []);
  if (devSet.has(device.id)) return true;

  const folderSet = new Set(user.allowedFolderIds || []);
  if (folderSet.size === 0) return false;

  const folderMap = new Map(orgFolders.map((f) => [f.id, f]));
  let cursorId: string | null | undefined = device.folderId;
  const visited = new Set<string>();
  while (cursorId && !visited.has(cursorId)) {
    if (folderSet.has(cursorId)) return true;
    visited.add(cursorId);
    cursorId = folderMap.get(cursorId)?.parentId || null;
  }
  return false;
}

export function filterWorkspaceForUser(
  user: ProUser,
  folders: ProFolder[],
  devices: ProDevice[],
): { folders: ProFolder[]; devices: ProDevice[] } {
  if (user.role === 'owner' || user.role === 'superadmin' || user.role === 'admin') {
    return { folders, devices };
  }
  const visibleDevices = devices.filter((d) => canUserAccessDevice(user, d, folders));
  const folderMap = new Map(folders.map((f) => [f.id, f]));
  const visibleFolderIds = new Set<string>(user.allowedFolderIds || []);

  // İzinli cihazların üst klasör zincirini de görünür tut (ağaç yapısının bozulmaması için)
  for (const d of visibleDevices) {
    let cid: string | null | undefined = d.folderId;
    const seen = new Set<string>();
    while (cid && !seen.has(cid)) {
      visibleFolderIds.add(cid);
      seen.add(cid);
      cid = folderMap.get(cid)?.parentId || null;
    }
  }
  // İzinli üst klasörlerin alt klasörlerini de göster
  let added = true;
  while (added) {
    added = false;
    for (const f of folders) {
      if (f.parentId && visibleFolderIds.has(f.parentId) && !visibleFolderIds.has(f.id)) {
        visibleFolderIds.add(f.id);
        added = true;
      }
    }
  }
  return {
    folders: folders.filter((f) => visibleFolderIds.has(f.id)),
    devices: visibleDevices,
  };
}

export function deleteOrganizationUser(orgId: string, userId: string): boolean {
  const db = loadDb();
  const idx = db.users.findIndex((u) => u.id === userId && u.organizationId === orgId && !isSuperAdminRole(u.role));
  if (idx < 0) return false;
  db.users.splice(idx, 1);
  saveDb();
  return true;
}

export function verifyProUserPassword(
  orgId: string,
  userId: string,
  password: string,
): boolean {
  const db = loadDb();
  const user = db.users.find((u) => u.id === userId && u.organizationId === orgId);
  if (!user || !password) return false;
  return verifyPassword(password, user.passwordHash);
}

export function deleteProAccount(
  orgId: string,
  userId: string,
  password: string,
  scope?: 'account' | 'organization',
): { deletedOrganization: boolean } {
  const db = loadDb();
  const user = db.users.find((u) => u.id === userId && u.organizationId === orgId);
  if (!user) {
    throw new Error('Kullanıcı bulunamadı.');
  }
  if (!password || !verifyPassword(password, user.passwordHash)) {
    throw new Error('Şifre hatalı.');
  }

  const removeEntireOrg = () => {
    db.organizations = db.organizations.filter((o) => o.id !== orgId);
    db.users = db.users.filter((u) => u.organizationId !== orgId);
    db.folders = db.folders.filter((f) => f.organizationId !== orgId);
    db.devices = db.devices.filter((d) => d.organizationId !== orgId);
    db.enrollLinks = db.enrollLinks.filter((l) => l.organizationId !== orgId);
    db.connectionLogs = db.connectionLogs.filter((c) => c.organizationId !== orgId);
    db.hostConsents = db.hostConsents.filter((h) => h.organizationId !== orgId);
    saveDb();
    return { deletedOrganization: true };
  };

  if (scope === 'organization') {
    if (user.role !== 'owner') {
      throw new Error('Organizasyonu yalnızca kurucu (sahip) silebilir.');
    }
    return removeEntireOrg();
  }

  if (scope === 'account') {
    if (user.role === 'owner') {
      const hasOtherUsers = db.users.some((u) => u.organizationId === orgId && u.id !== userId);
      if (hasOtherUsers) {
        throw new Error(
          'Organizasyonda başka kullanıcılar bulunduğu için kurucu hesabı tek başına silinemez. Tüm organizasyonu silmek için "Organizasyonu Kalıcı Olarak Sil" seçeneğini kullanın.',
        );
      }
      return removeEntireOrg();
    }
    db.users = db.users.filter((u) => u.id !== userId);
    saveDb();
    return { deletedOrganization: false };
  }

  if (user.role === 'owner') {
    return removeEntireOrg();
  }
  db.users = db.users.filter((u) => u.id !== userId);
  saveDb();
  return { deletedOrganization: false };
}

export function ensureFolder(input: {
  organizationId: string;
  name: string;
  parentId?: string | null;
  externalId?: string;
  externalCode?: string;
}): ProFolder {
  const db = loadDb();
  const extId = input.externalId?.trim();
  const parentId = input.parentId?.trim() || null;
  const cleanName = input.name.trim() || 'Genel';

  let folder = extId
    ? db.folders.find((f) => f.organizationId === input.organizationId && f.externalId === extId)
    : db.folders.find(
        (f) =>
          f.organizationId === input.organizationId &&
          (f.parentId || null) === parentId &&
          f.name.toLocaleLowerCase('tr-TR') === cleanName.toLocaleLowerCase('tr-TR'),
      );

  if (folder) {
    let dirty = false;
    if (cleanName && folder.name !== cleanName) {
      folder.name = cleanName;
      dirty = true;
    }
    if (input.externalCode && folder.externalCode !== input.externalCode.trim()) {
      folder.externalCode = input.externalCode.trim();
      dirty = true;
    }
    if (dirty) saveDb();
    return folder;
  }

  folder = {
    id: crypto.randomUUID(),
    organizationId: input.organizationId,
    parentId,
    name: cleanName,
    externalId: extId || undefined,
    externalCode: input.externalCode?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  db.folders.push(folder);
  saveDb();
  return folder;
}

export function listOrganizationFolders(orgId: string): ProFolder[] {
  return loadDb()
    .folders.filter((f) => f.organizationId === orgId)
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'));
}

export function deleteOrganizationFolder(orgId: string, folderId: string): boolean {
  const db = loadDb();
  if (!db.folders.some((f) => f.id === folderId && f.organizationId === orgId)) return false;
  const toDelete = new Set<string>([folderId]);
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const f of db.folders) {
      if (f.organizationId === orgId && f.parentId && toDelete.has(f.parentId) && !toDelete.has(f.id)) {
        toDelete.add(f.id);
        expanded = true;
      }
    }
  }
  db.folders = db.folders.filter((f) => !(f.organizationId === orgId && toDelete.has(f.id)));
  db.devices = db.devices.filter((d) => !(d.organizationId === orgId && toDelete.has(d.folderId)));
  saveDb();
  return true;
}

export function listOrganizationDevices(orgId: string): ProDevice[] {
  return loadDb().devices.filter((d) => d.organizationId === orgId);
}

export function findOrganizationIdsByAysDeskId(aysDeskId: string): string[] {
  const norm = normalizeAysId(aysDeskId);
  if (!norm) return [];
  const orgIds = new Set<string>();
  for (const d of loadDb().devices) {
    if (d.aysDeskId === norm) orgIds.add(d.organizationId);
  }
  return Array.from(orgIds);
}

export function upsertOrganizationDevice(input: {
  organizationId: string;
  folderId: string;
  aysDeskId: string;
  machineAlias: string;
  machineName?: string;
  windowsUser?: string;
  appVersion?: string;
  unattendedPassword?: string;
  updatePassword?: boolean;
  notes?: string;
  isService?: boolean;
  enrolledAt?: string;
}): ProDevice {
  const db = loadDb();
  const normalizedId = normalizeAysId(input.aysDeskId);
  const now = new Date().toISOString();
  const existing = db.devices.find(
    (d) => d.organizationId === input.organizationId && d.aysDeskId === normalizedId,
  );

  if (existing) {
    existing.folderId = input.folderId;
    if (input.machineAlias.trim()) existing.machineAlias = input.machineAlias.trim();
    if (input.machineName) existing.machineName = input.machineName.trim();
    if (input.windowsUser) existing.windowsUser = input.windowsUser.trim();
    if (input.appVersion) existing.appVersion = input.appVersion.trim();
    if (input.updatePassword !== false && input.unattendedPassword !== undefined) {
      existing.encryptedPassword = encryptSecret(input.unattendedPassword);
    }
    if (input.notes !== undefined) existing.notes = input.notes.trim().slice(0, 20) || undefined;
    if (typeof input.isService === 'boolean') existing.isService = input.isService;
    if (input.enrolledAt) existing.lastEnrolledAt = input.enrolledAt;
    existing.updatedAt = now;
    saveDb();
    return existing;
  }

  const created: ProDevice = {
    id: crypto.randomUUID(),
    organizationId: input.organizationId,
    folderId: input.folderId,
    aysDeskId: normalizedId,
    machineAlias: input.machineAlias.trim() || normalizedId,
    machineName: input.machineName?.trim() || undefined,
    windowsUser: input.windowsUser?.trim() || undefined,
    appVersion: input.appVersion?.trim() || undefined,
    encryptedPassword: encryptSecret(input.unattendedPassword),
    notes: input.notes?.trim().slice(0, 20) || undefined,
    isService: Boolean(input.isService),
    lastEnrolledAt: input.enrolledAt,
    createdAt: now,
    updatedAt: now,
  };
  db.devices.push(created);
  saveDb();
  return created;
}

export function updateOrganizationDevice(
  orgId: string,
  deviceId: string,
  patch: {
    folderId?: string;
    aysDeskId?: string;
    machineAlias?: string;
    unattendedPassword?: string;
    updatePassword?: boolean;
    notes?: string;
  },
): ProDevice | null {
  const db = loadDb();
  const device = db.devices.find((d) => d.organizationId === orgId && d.id === deviceId);
  if (!device) return null;

  if (patch.folderId) {
    const folderExists = db.folders.some((f) => f.organizationId === orgId && f.id === patch.folderId);
    if (folderExists) device.folderId = patch.folderId;
  }
  if (patch.aysDeskId !== undefined) {
    const norm = normalizeAysId(patch.aysDeskId);
    if (norm.length === 9) device.aysDeskId = norm;
  }
  if (patch.machineAlias !== undefined && patch.machineAlias.trim()) {
    device.machineAlias = patch.machineAlias.trim();
  }
  if (patch.notes !== undefined) {
    device.notes = patch.notes.trim().slice(0, 20) || undefined;
  }
  if (patch.updatePassword) {
    device.encryptedPassword = encryptSecret(patch.unattendedPassword);
  }
  device.updatedAt = new Date().toISOString();
  saveDb();
  return device;
}

export function findOrganizationDeviceByAysDeskId(orgId: string, aysDeskId: string): ProDevice | null {
  const norm = normalizeAysId(aysDeskId);
  if (norm.length !== 9) return null;
  return loadDb().devices.find((d) => d.organizationId === orgId && d.aysDeskId === norm) || null;
}

export function deleteOrganizationDevice(orgId: string, deviceIdOrAysId: string): boolean {
  const db = loadDb();
  const norm = normalizeAysId(deviceIdOrAysId);
  const idx = db.devices.findIndex(
    (d) => d.organizationId === orgId && (d.id === deviceIdOrAysId || (norm.length === 9 && d.aysDeskId === norm)),
  );
  if (idx < 0) return false;
  db.devices.splice(idx, 1);
  saveDb();
  return true;
}

export function createProEnrollLink(input: {
  organizationId: string;
  folderId: string;
  customerName: string;
  machineAlias: string;
  installType?: 'exe' | 'service';
  code?: string;
  presetPassword?: string;
  callbackUrl?: string;
  callbackSecret?: string;
  expiresAt?: string;
  expiresInHours?: number;
}): ProEnrollLink {
  const db = loadDb();
  let code = (input.code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const collidesWithOtherOrg =
    Boolean(code) &&
    db.enrollLinks.some((l) => l.code === code && l.organizationId !== input.organizationId);
  if (!code || code.length < 6 || collidesWithOtherOrg) {
    do {
      code = generateCode(8);
    } while (db.enrollLinks.some((l) => l.code === code));
  }

  const expiresAt = input.expiresAt && Number.isFinite(Date.parse(input.expiresAt))
    ? new Date(input.expiresAt).toISOString()
    : new Date(Date.now() + Math.min(Math.max(input.expiresInHours || 72, 1), 720) * 3_600_000).toISOString();

  const existingIdx = db.enrollLinks.findIndex(
    (l) => l.code === code && l.organizationId === input.organizationId,
  );
  const record: ProEnrollLink = {
    code,
    organizationId: input.organizationId,
    folderId: input.folderId,
    customerName: input.customerName.trim(),
    machineAlias: input.machineAlias.trim() || 'Makine',
    installType: input.installType === 'service' ? 'service' : 'exe',
    presetPasswordEncrypted: encryptSecret(input.presetPassword),
    callbackUrl: input.callbackUrl?.trim() || undefined,
    callbackSecret: input.callbackSecret?.trim() || undefined,
    expiresAt,
    createdAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    db.enrollLinks[existingIdx] = record;
  } else {
    db.enrollLinks.unshift(record);
  }
  saveDb();
  return record;
}

export function getValidProEnrollLink(code: string): ProEnrollLink | null {
  const normalized = (code || '').trim().toUpperCase();
  if (!normalized) return null;
  const link = loadDb().enrollLinks.find((l) => l.code === normalized);
  if (!link) return null;
  if (Date.parse(link.expiresAt) <= Date.now()) return null;
  return link;
}

export function findEnrollLinkByCodeAnyTime(code: string): ProEnrollLink | null {
  const normalized = (code || '').trim().toUpperCase();
  if (!normalized) return null;
  return loadDb().enrollLinks.find((l) => l.code === normalized) || null;
}

export function markProEnrollLinkUsed(code: string, aysDeskId: string): void {
  const db = loadDb();
  const link = db.enrollLinks.find((l) => l.code === code.trim().toUpperCase());
  if (!link) return;
  link.usedAt = new Date().toISOString();
  link.enrolledAysDeskId = normalizeAysId(aysDeskId);
  saveDb();
}

export function listOrganizationEnrollLinks(orgId: string, limit = 30): ProEnrollLink[] {
  return loadDb()
    .enrollLinks.filter((l) => l.organizationId === orgId)
    .slice(0, limit);
}

export function findOrganizationEnrollLinkByCode(orgId: string, code: string): ProEnrollLink | null {
  const normalized = (code || '').trim().toUpperCase();
  if (!normalized) return null;
  return loadDb().enrollLinks.find((l) => l.organizationId === orgId && l.code === normalized) || null;
}

export function deleteProEnrollLink(orgId: string, code: string): boolean {
  const db = loadDb();
  const normalized = (code || '').trim().toUpperCase();
  const idx = db.enrollLinks.findIndex((l) => l.organizationId === orgId && l.code === normalized);
  if (idx < 0) return false;
  db.enrollLinks.splice(idx, 1);
  saveDb();
  return true;
}

const MAX_CONNECTION_LOGS = 5000;

export function recordConnectionLog(input: Omit<ConnectionHistoryEntry, 'id'>): ConnectionHistoryEntry {
  const db = loadDb();
  const targetAysId = normalizeAysId(input.targetAysId);
  const callerAysId = normalizeAysId(input.callerAysId);
  let deviceId = input.deviceId;
  let deviceAlias = input.deviceAlias;
  let customerFolderName = input.customerFolderName;

  if (input.organizationId && targetAysId.length === 9) {
    const dev = db.devices.find(
      (d) => d.organizationId === input.organizationId && d.aysDeskId === targetAysId,
    );
    if (dev) {
      deviceId = deviceId || dev.id;
      deviceAlias = deviceAlias || dev.machineAlias;
      dev.lastConnectedAt = input.endedAt;
      dev.updatedAt = input.endedAt;
      const folder = db.folders.find(
        (f) => f.organizationId === input.organizationId && f.id === dev.folderId,
      );
      if (folder) customerFolderName = customerFolderName || folder.name;
    }
  }

  const record: ConnectionHistoryEntry = {
    id: crypto.randomUUID(),
    ...input,
    callerAysId,
    targetAysId,
    deviceId,
    deviceAlias,
    customerFolderName,
    durationSeconds: Math.max(0, Math.round(input.durationSeconds || 0)),
  };

  db.connectionLogs.unshift(record);
  if (db.connectionLogs.length > MAX_CONNECTION_LOGS) {
    db.connectionLogs.length = MAX_CONNECTION_LOGS;
  }
  saveDb();
  return record;
}

export function listOrganizationConnectionLogs(
  orgId: string,
  filters?: {
    userId?: string;
    targetAysId?: string;
    authMethod?: ConnectionAuthMethod;
    limit?: number;
  },
): ConnectionHistoryEntry[] {
  const cleanTarget = filters?.targetAysId ? normalizeAysId(filters.targetAysId) : '';
  const limit = Math.min(Math.max(filters?.limit || 100, 1), 500);
  return loadDb()
    .connectionLogs.filter((l) => {
      if (l.organizationId !== orgId) return false;
      if (filters?.userId && l.proUserId !== filters.userId) return false;
      if (cleanTarget && !l.targetAysId.includes(cleanTarget)) return false;
      if (filters?.authMethod && l.authMethod !== filters.authMethod) return false;
      return true;
    })
    .slice(0, limit);
}

export function sanitizeConnectionEntryForPeer(entry: ConnectionHistoryEntry): ConnectionHistoryEntry {
  return {
    id: entry.id,
    sessionId: entry.sessionId,
    organizationName: entry.organizationName,
    proUserId: entry.proUserId,
    proUserName: entry.proUserName,
    callerAysId: entry.callerAysId,
    callerName: entry.callerName,
    targetAysId: entry.targetAysId,
    targetName: entry.targetName,
    deviceAlias: entry.deviceAlias,
    authMethod: entry.authMethod,
    startedAt: entry.startedAt,
    endedAt: entry.endedAt,
    durationSeconds: entry.durationSeconds,
    endReason: entry.endReason,
  };
}

export function listDeviceConnectionHistory(aysDeskId: string, limit = 100): ConnectionHistoryEntry[] {
  const clean = normalizeAysId(aysDeskId);
  if (clean.length !== 9) return [];
  const max = Math.min(Math.max(limit || 100, 1), 250);
  return loadDb()
    .connectionLogs.filter((l) => l.targetAysId === clean || (!l.proUserId && l.callerAysId === clean))
    .slice(0, max)
    .map(sanitizeConnectionEntryForPeer);
}

export function ensureOtherUnknownFolder(orgId: string): ProFolder {
  return ensureFolder({
    organizationId: orgId,
    name: 'Diğer / Bilinmeyen',
  });
}

export function upsertHostOrgConsent(input: {
  aysDeskId: string;
  organizationId: string;
  allowConnect: boolean;
  allowPasswordSync: boolean;
}): HostOrgConsent | null {
  const db = loadDb();
  const cleanId = normalizeAysId(input.aysDeskId);
  if (cleanId.length !== 9) return null;
  const org = db.organizations.find((o) => o.id === input.organizationId);
  if (!org) return null;

  const now = new Date().toISOString();
  let existing = db.hostConsents.find(
    (c) => c.aysDeskId === cleanId && c.organizationId === org.id,
  );
  if (existing) {
    existing.organizationName = org.name;
    existing.allowConnect = input.allowConnect;
    existing.allowPasswordSync = input.allowPasswordSync;
    existing.updatedAt = now;
  } else {
    existing = {
      aysDeskId: cleanId,
      organizationId: org.id,
      organizationName: org.name,
      allowConnect: input.allowConnect,
      allowPasswordSync: input.allowPasswordSync,
      updatedAt: now,
    };
    db.hostConsents.push(existing);
  }
  saveDb();
  return existing;
}

export function listHostOrgConsents(aysDeskId: string): HostOrgConsent[] {
  const db = loadDb();
  const cleanId = normalizeAysId(aysDeskId);
  if (cleanId.length !== 9) return [];

  const map = new Map<string, HostOrgConsent>();
  // Cihazın kayıtlı olduğu organizasyonlar için varsayılan satır oluştur (Henüz explicit kayıt yoksa allowConnect=true, allowPasswordSync=true)
  for (const dev of db.devices) {
    if (dev.aysDeskId !== cleanId) continue;
    const org = db.organizations.find((o) => o.id === dev.organizationId);
    if (!org) continue;
    if (!map.has(org.id)) {
      map.set(org.id, {
        aysDeskId: cleanId,
        organizationId: org.id,
        organizationName: org.name,
        allowConnect: true,
        allowPasswordSync: Boolean(dev.encryptedPassword),
        updatedAt: dev.updatedAt || dev.createdAt,
      });
    }
  }
  for (const c of db.hostConsents) {
    if (c.aysDeskId !== cleanId) continue;
    const org = db.organizations.find((o) => o.id === c.organizationId);
    map.set(c.organizationId, {
      ...c,
      organizationName: org?.name || c.organizationName,
    });
  }
  return Array.from(map.values()).sort((a, b) =>
    a.organizationName.localeCompare(b.organizationName, 'tr'),
  );
}

export function getHostOrgConsent(aysDeskId: string, orgId: string): HostOrgConsent | null {
  const cleanId = normalizeAysId(aysDeskId);
  if (cleanId.length !== 9) return null;
  const db = loadDb();
  const explicit = db.hostConsents.find(
    (c) => c.aysDeskId === cleanId && c.organizationId === orgId,
  );
  if (explicit) return explicit;
  const dev = db.devices.find(
    (d) => d.organizationId === orgId && d.aysDeskId === cleanId,
  );
  if (!dev) return null;
  const org = db.organizations.find((o) => o.id === orgId);
  return {
    aysDeskId: cleanId,
    organizationId: orgId,
    organizationName: org?.name || 'Pro Firma',
    allowConnect: true,
    allowPasswordSync: true,
    updatedAt: dev.updatedAt,
  };
}

export function syncPasswordToConsentedOrgs(
  aysDeskId: string,
  password: string,
  machineAlias?: string,
): string[] {
  const cleanId = normalizeAysId(aysDeskId);
  const cleanPass = (password || '').trim();
  if (cleanId.length !== 9 || !cleanPass) return [];

  const db = loadDb();
  const consents = listHostOrgConsents(cleanId);
  const updatedOrgIds: string[] = [];
  const enc = encryptSecret(cleanPass);
  const now = new Date().toISOString();

  for (const c of consents) {
    if (!c.allowPasswordSync) continue;
    const devs = db.devices.filter(
      (d) => d.organizationId === c.organizationId && d.aysDeskId === cleanId,
    );
    if (devs.length === 0) continue;
    for (const d of devs) {
      d.encryptedPassword = enc;
      if (machineAlias && machineAlias.trim()) {
        d.machineAlias = machineAlias.trim();
      }
      d.updatedAt = now;
    }
    updatedOrgIds.push(c.organizationId);
  }
  if (updatedOrgIds.length > 0) saveDb();
  return updatedOrgIds;
}
