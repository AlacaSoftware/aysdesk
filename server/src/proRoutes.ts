import type { Express, NextFunction, Request, Response } from 'express';
import type { ConnectionAuthMethod } from '@aysdesk/shared';
import {
  authenticateProUser,
  canUserAccessDevice,
  createOrganizationUser,
  createProEnrollLink,
  decryptSecret,
  deleteOrganizationDevice,
  deleteOrganizationFolder,
  deleteOrganizationUser,
  deleteProAccount,
  verifyProUserPassword,
  deleteProEnrollLink,
  ensureBootstrapOrganization,
  ensureFolder,
  filterWorkspaceForUser,
  findOrganizationByApiKey,
  findEnrollLinkByCodeAnyTime,
  findOrganizationDeviceByAysDeskId,
  findOrganizationEnrollLinkByCode,
  findOrganizationIdsByAysDeskId,
  getActiveProUserFromToken,
  getOrganizationById,
  getValidProEnrollLink,
  isSuperAdminRole,
  listOrganizationConnectionLogs,
  listOrganizationDevices,
  listOrganizationEnrollLinks,
  listOrganizationFolders,
  listOrganizationUsers,
  markProEnrollLinkUsed,
  normalizeAysId,
  registerProOrganization,
  resolveUserPermissions,
  signProToken,
  updateOrganizationDevice,
  updateOrganizationIntegration,
  updateOrganizationUser,
  upsertOrganizationDevice,
  verifyPassword,
  type ProOrganization,
  type ProUser,
  type ProUserPermissions,
  type ProUserRole,
} from './proStore.js';
import { validateWebhookUrl } from './security.js';

async function postWebhookWithRetry(
  url: string,
  headers: Record<string, string>,
  payload: unknown,
  timeoutMs = 8000,
  maxAttempts = 2,
): Promise<globalThis.Response | null> {
  const check = validateWebhookUrl(url);
  if (!check.ok) {
    console.warn(`[AysDesk Webhook] Engellendi (${url}): ${check.error}`);
    return null;
  }
  const body = JSON.stringify(payload);
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers,
        body,
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (resp.ok || (resp.status < 500 && resp.status !== 429) || attempt === maxAttempts) {
        if (!resp.ok) {
          console.warn(`[AysDesk Webhook] Hata (${url}): HTTP ${resp.status}`);
        }
        return resp;
      }
    } catch (err) {
      clearTimeout(timer);
      if (attempt === maxAttempts) {
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`[AysDesk Webhook] Teslimat başarısız (${url}): ${msg}`);
        return null;
      }
    }
    await new Promise((r) => setTimeout(r, 400 * attempt));
  }
  return null;
}

interface AuthedProRequest extends Request {
  proUser?: ProUser;
  proOrg?: ProOrganization;
}

interface IntegrationRequest extends Request {
  integrationOrg?: ProOrganization;
}

export interface ProRoutesDeps {
  getOnlinePeerIds: () => Set<string>;
  getPublicOrigin: (req: Request) => string;
  broadcastProPeerStatus?: (orgIds: string[], aysDeskId: string, online: boolean) => void;
  broadcastProWorkspaceChanged?: (orgId: string, reason: string) => void;
}

function sanitizeUser(u: ProUser) {
  const perms = resolveUserPermissions(u);
  return {
    id: u.id,
    organizationId: u.organizationId,
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    isActive: u.isActive,
    allowedFolderIds: u.allowedFolderIds || [],
    allowedDeviceIds: u.allowedDeviceIds || [],
    canUseSavedPassword: perms.canUseSavedPassword,
    permissions: perms,
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt || null,
  };
}

export interface ProRealtimeHub {
  notifyPeerStatus: (aysDeskId: string, online: boolean) => void;
  syncHostPasswordToOrg: (orgId: string, aysDeskId: string, password: string, machineAlias?: string) => Promise<void>;
  notifyConnectionLog: (orgId: string) => void;
}

export function registerProAndIntegrationRoutes(app: Express, deps: ProRoutesDeps): ProRealtimeHub {
  const { organization, createdBootstrap } = ensureBootstrapOrganization();
  if (createdBootstrap) {
    console.log(`  [AysDesk Pro] İlk organizasyon oluşturuldu: ${organization.name} (bilgiler data/bootstrap-owner.txt içinde)`);
  }

  // Sıfır-polling gerçek zamanlı SSE kanalı (organizasyon bazlı)
  const sseClients = new Map<string, Set<Response>>();
  const pushOrgEvent = (orgId: string, event: string, payload: unknown): void => {
    if (event === 'workspace-changed') {
      const reason = String((payload as { reason?: string })?.reason || 'change');
      deps.broadcastProWorkspaceChanged?.(orgId, reason);
    }
    const set = sseClients.get(orgId);
    if (!set || set.size === 0) return;
    const frame = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of Array.from(set)) {
      try {
        res.write(frame);
      } catch {
        set.delete(res);
      }
    }
  };

  setInterval(() => {
    for (const set of sseClients.values()) {
      for (const res of Array.from(set)) {
        try {
          res.write(': ping\n\n');
        } catch {
          set.delete(res);
        }
      }
    }
  }, 25_000).unref();

  app.get('/api/pro/events', (req, res) => {
    const authHeader = String(req.headers.authorization || '');
    const token =
      (authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '') ||
      String(req.query.token || '').trim();
    const resolved = token ? getActiveProUserFromToken(token) : null;
    if (!resolved) {
      res.status(401).json({ error: 'Oturum geçersiz.' });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();
    res.write(`event: ready\ndata: ${JSON.stringify({ ok: true })}\n\n`);

    const orgId = resolved.organization.id;
    let set = sseClients.get(orgId);
    if (!set) {
      set = new Set();
      sseClients.set(orgId, set);
    }
    set.add(res);

    req.on('close', () => {
      set?.delete(res);
      if (set && set.size === 0) sseClients.delete(orgId);
    });
  });

  const requireProAuth = (req: AuthedProRequest, res: Response, next: NextFunction) => {
    const auth = String(req.headers.authorization || '');
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (!token) {
      res.status(401).json({ error: 'Oturum gerekli.' });
      return;
    }
    const resolved = getActiveProUserFromToken(token);
    if (!resolved) {
      res.status(401).json({ error: 'Oturum geçersiz veya süresi dolmuş.' });
      return;
    }
    req.proUser = resolved.user;
    req.proOrg = resolved.organization;
    next();
  };

  const requirePerm = (key: keyof ProUserPermissions) => {
    return (req: AuthedProRequest, res: Response, next: NextFunction) => {
      if (!req.proUser) {
        res.status(401).json({ error: 'Oturum gerekli.' });
        return;
      }
      const perms = resolveUserPermissions(req.proUser);
      if (!perms[key]) {
        res.status(403).json({ error: 'Bu işlem için yetkiniz bulunmuyor.' });
        return;
      }
      next();
    };
  };

  const requireIntegrationKey = (req: IntegrationRequest, res: Response, next: NextFunction) => {
    const key = String(req.headers['x-aysdesk-key'] || '').trim();
    const org = findOrganizationByApiKey(key);
    if (!org) {
      res.status(401).json({ error: 'Geçersiz AysDesk API anahtarı (X-AysDesk-Key).' });
      return;
    }
    req.integrationOrg = org;
    next();
  };

  // =========================================================================
  // AYSDESK PROFESSIONAL AUTH & WORKSPACE API
  // =========================================================================

  app.post('/api/pro/auth/login', (req, res) => {
    const body = req.body as { email?: string; password?: string };
    if (!body?.email || !body?.password) {
      res.status(400).json({ error: 'E-posta ve şifre zorunludur.' });
      return;
    }
    const authed = authenticateProUser(body.email, body.password);
    if (!authed) {
      res.status(401).json({ error: 'E-posta veya şifre hatalı, ya da hesabınız pasif.' });
      return;
    }
    const token = signProToken(authed.user);
    res.json({
      token,
      user: sanitizeUser(authed.user),
      organization: {
        id: authed.organization.id,
        name: authed.organization.name,
        slug: authed.organization.slug,
      },
    });
  });

  const registerBuckets = new Map<string, { count: number; resetAt: number }>();
  const checkRegisterRateLimit = (ip: string): boolean => {
    const now = Date.now();
    const b = registerBuckets.get(ip);
    if (!b || now > b.resetAt) {
      registerBuckets.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
      return true;
    }
    if (b.count >= 15) return false;
    b.count += 1;
    return true;
  };

  app.post('/api/pro/auth/register', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRegisterRateLimit(ip)) {
      res.status(429).json({ error: 'Çok fazla kayıt denemesi. Lütfen birkaç dakika sonra tekrar deneyin.' });
      return;
    }
    const body = req.body as {
      organizationName?: string;
      fullName?: string;
      phone?: string;
      email?: string;
      password?: string;
      passwordConfirm?: string;
      acceptedTerms?: boolean;
    };
    if (!body?.organizationName?.trim() || !body?.fullName?.trim() || !body?.email?.trim() || !body?.password) {
      res.status(400).json({ error: 'Organizasyon adı, ad soyad, e-posta ve şifre zorunludur.' });
      return;
    }
    const phoneDigits = (body.phone || '').replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      res.status(400).json({ error: 'Geçerli bir telefon numarası girin (en az 10 hane).' });
      return;
    }
    if (typeof body.passwordConfirm === 'string' && body.password !== body.passwordConfirm) {
      res.status(400).json({ error: 'Şifre ve şifre tekrarı birbiriyle eşleşmiyor.' });
      return;
    }
    if (body.acceptedTerms !== true) {
      res.status(400).json({ error: 'KVKK Aydınlatma Metni ve Uygulama Kullanım Yükümlülükleri onaylanmalıdır.' });
      return;
    }
    try {
      const created = registerProOrganization({
        organizationName: body.organizationName,
        fullName: body.fullName,
        phone: body.phone,
        email: body.email,
        password: body.password,
        acceptedTerms: true,
      });
      const token = signProToken(created.user);
      res.status(201).json({
        token,
        user: sanitizeUser(created.user),
        organization: {
          id: created.organization.id,
          name: created.organization.name,
          slug: created.organization.slug,
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Kayıt oluşturulamadı.';
      res.status(msg.includes('zaten kayıtlı') ? 409 : 400).json({ error: msg });
    }
  });

  app.get('/api/pro/me', requireProAuth, (req: AuthedProRequest, res) => {
    res.json({
      user: sanitizeUser(req.proUser!),
      organization: {
        id: req.proOrg!.id,
        name: req.proOrg!.name,
        slug: req.proOrg!.slug,
      },
    });
  });

  app.post('/api/pro/auth/change-password', requireProAuth, (req: AuthedProRequest, res) => {
    const body = req.body as { currentPassword?: string; newPassword?: string };
    if (!body?.currentPassword || !body?.newPassword || body.newPassword.length < 6) {
      res.status(400).json({ error: 'Mevcut şifre ve en az 6 karakterli yeni şifre zorunludur.' });
      return;
    }
    if (!verifyPassword(body.currentPassword, req.proUser!.passwordHash)) {
      res.status(400).json({ error: 'Mevcut şifre hatalı.' });
      return;
    }
    const updated = updateOrganizationUser(req.proOrg!.id, req.proUser!.id, {
      password: body.newPassword,
    });
    if (!updated) {
      res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
      return;
    }
    const token = signProToken(updated);
    res.json({ ok: true, token });
  });

  app.post('/api/pro/auth/verify-password', requireProAuth, (req: AuthedProRequest, res) => {
    const body = req.body as { password?: string };
    if (!body?.password) {
      res.status(400).json({ error: 'Şifrenizi girin.' });
      return;
    }
    const valid = verifyProUserPassword(req.proOrg!.id, req.proUser!.id, body.password);
    if (!valid) {
      res.status(403).json({ error: 'Şifre hatalı.' });
      return;
    }
    res.json({ ok: true });
  });

  app.delete('/api/pro/auth/account', requireProAuth, (req: AuthedProRequest, res) => {
    const body = req.body as { password?: string; scope?: 'account' | 'organization' };
    if (!body?.password) {
      res.status(400).json({ error: 'Silme işlemini onaylamak için şifrenizi girin.' });
      return;
    }
    const scope = body.scope === 'organization' || body.scope === 'account' ? body.scope : undefined;
    try {
      const result = deleteProAccount(req.proOrg!.id, req.proUser!.id, body.password, scope);
      res.json({ ok: true, deletedOrganization: result.deletedOrganization });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Silme işlemi başarısız.';
      const status = msg.includes('hatalı') || msg.includes('yalnızca kurucu') ? 403 : 400;
      res.status(status).json({ error: msg });
    }
  });

  app.get('/api/pro/workspace', requireProAuth, (req: AuthedProRequest, res) => {
    const orgId = req.proOrg!.id;
    const actorPerms = resolveUserPermissions(req.proUser!);
    const onlineSet = deps.getOnlinePeerIds();
    const allFolders = listOrganizationFolders(orgId);
    const allDevices = listOrganizationDevices(orgId);
    const { folders, devices } = filterWorkspaceForUser(req.proUser!, allFolders, allDevices);
    const origin = deps.getPublicOrigin(req);

    const devicesByFolder = new Map<string, typeof devices>();
    for (const d of devices) {
      const list = devicesByFolder.get(d.folderId) || [];
      list.push(d);
      devicesByFolder.set(d.folderId, list);
    }

    const folderItems = folders.map((f) => {
      const folderDevices = (devicesByFolder.get(f.id) || [])
        .sort((a, b) => a.machineAlias.localeCompare(b.machineAlias, 'tr'))
        .map((d) => ({
          id: d.id,
          folderId: d.folderId,
          aysDeskId: d.aysDeskId,
          machineAlias: d.machineAlias,
          machineName: d.machineName || null,
          windowsUser: d.windowsUser || null,
          appVersion: d.appVersion || null,
          hasPassword: Boolean(d.encryptedPassword),
          unattendedPassword: actorPerms.canViewSavedPasswords ? decryptSecret(d.encryptedPassword) || null : null,
          notes: d.notes || null,
          isService: Boolean(d.isService),
          online: onlineSet.has(d.aysDeskId),
          lastEnrolledAt: d.lastEnrolledAt || null,
          lastConnectedAt: d.lastConnectedAt || null,
        }));
      return {
        id: f.id,
        parentId: f.parentId || null,
        name: f.name,
        externalId: f.externalId || null,
        externalCode: f.externalCode || null,
        devices: folderDevices,
      };
    });

    const recentLinks = listOrganizationEnrollLinks(orgId, 25).map((l) => ({
      code: l.code,
      folderId: l.folderId,
      customerName: l.customerName,
      machineAlias: l.machineAlias,
      installType: l.installType || 'exe',
      downloadUrl: `${origin}/d/${l.code}`,
      expiresAt: l.expiresAt,
      usedAt: l.usedAt || null,
      enrolledAysDeskId: l.enrolledAysDeskId || null,
      createdAt: l.createdAt,
    }));

    res.json({
      organization: {
        id: req.proOrg!.id,
        name: req.proOrg!.name,
        slug: req.proOrg!.slug,
      },
      folders: folderItems,
      recentLinks,
    });
  });

  // Bağlantı loglarını canViewLogs yetkisine sahip kullanıcılar görüntüleyebilir
  app.get('/api/pro/logs', requireProAuth, requirePerm('canViewLogs'), (req: AuthedProRequest, res) => {

    const userId = typeof req.query.userId === 'string' && req.query.userId.trim()
      ? req.query.userId.trim()
      : undefined;
    const targetAysId = typeof req.query.targetAysId === 'string' && req.query.targetAysId.trim()
      ? req.query.targetAysId.trim()
      : undefined;
    const authRaw = typeof req.query.authMethod === 'string' ? req.query.authMethod.trim() : '';
    const authMethod: ConnectionAuthMethod | undefined =
      authRaw === 'password' || authRaw === 'approval' ? authRaw : undefined;
    const limitNum = Number(req.query.limit || 100);

    const logs = listOrganizationConnectionLogs(req.proOrg!.id, {
      userId,
      targetAysId,
      authMethod,
      limit: Number.isFinite(limitNum) ? limitNum : 100,
    });

    const users = listOrganizationUsers(req.proOrg!.id).map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
    }));

    res.json({ logs, users });
  });

  app.post('/api/pro/folders', requireProAuth, requirePerm('canManageDevices'), (req: AuthedProRequest, res) => {
    const body = req.body as { name?: string; parentId?: string | null; externalCode?: string };
    if (!body?.name?.trim()) {
      res.status(400).json({ error: 'Klasör / müşteri adı zorunludur.' });
      return;
    }
    const folder = ensureFolder({
      organizationId: req.proOrg!.id,
      name: body.name,
      parentId: body.parentId || null,
      externalCode: body.externalCode,
    });
    pushOrgEvent(req.proOrg!.id, 'workspace-changed', { reason: 'folder' });
    res.json(folder);
  });

  app.delete('/api/pro/folders/:id', requireProAuth, requirePerm('canManageDevices'), (req: AuthedProRequest, res) => {
    const ok = deleteOrganizationFolder(req.proOrg!.id, String(req.params.id || ''));
    if (!ok) {
      res.status(404).json({ error: 'Klasör bulunamadı.' });
      return;
    }
    pushOrgEvent(req.proOrg!.id, 'workspace-changed', { reason: 'folder' });
    res.json({ ok: true });
  });

  app.post('/api/pro/devices', requireProAuth, requirePerm('canManageDevices'), (req: AuthedProRequest, res) => {
    const body = req.body as {
      folderId?: string;
      folderName?: string;
      aysDeskId?: string;
      machineAlias?: string;
      unattendedPassword?: string;
      notes?: string;
    };
    const norm = normalizeAysId(body?.aysDeskId || '');
    if (norm.length !== 9) {
      res.status(400).json({ error: '9 haneli geçerli AysDesk kodu giriniz.' });
      return;
    }
    let folderId = body.folderId || '';
    if (!folderId) {
      const f = ensureFolder({
        organizationId: req.proOrg!.id,
        name: body.folderName || 'Genel',
      });
      folderId = f.id;
    }
    const dev = upsertOrganizationDevice({
      organizationId: req.proOrg!.id,
      folderId,
      aysDeskId: norm,
      machineAlias: body.machineAlias || norm,
      unattendedPassword: body.unattendedPassword,
      notes: body.notes,
    });
    pushOrgEvent(req.proOrg!.id, 'workspace-changed', { reason: 'device' });
    res.json(dev);
  });

  app.patch('/api/pro/devices/:id', requireProAuth, requirePerm('canManageDevices'), (req: AuthedProRequest, res) => {
    const actorPerms = resolveUserPermissions(req.proUser!);
    const body = req.body as {
      folderId?: string;
      aysDeskId?: string;
      machineAlias?: string;
      unattendedPassword?: string;
      updatePassword?: boolean;
      notes?: string;
    };
    const updated = updateOrganizationDevice(req.proOrg!.id, String(req.params.id || ''), {
      folderId: body?.folderId,
      aysDeskId: body?.aysDeskId,
      machineAlias: body?.machineAlias,
      notes: body?.notes,
      unattendedPassword: actorPerms.canViewSavedPasswords ? body?.unattendedPassword : undefined,
      updatePassword: actorPerms.canViewSavedPasswords ? Boolean(body?.updatePassword) : false,
    });
    if (!updated) {
      res.status(404).json({ error: 'Cihaz bulunamadı.' });
      return;
    }
    pushOrgEvent(req.proOrg!.id, 'workspace-changed', { reason: 'device' });
    res.json({
      id: updated.id,
      folderId: updated.folderId,
      aysDeskId: updated.aysDeskId,
      machineAlias: updated.machineAlias,
      hasPassword: Boolean(updated.encryptedPassword),
      unattendedPassword: actorPerms.canViewSavedPasswords ? decryptSecret(updated.encryptedPassword) || null : null,
      notes: updated.notes || null,
      isService: Boolean(updated.isService),
    });
  });

  app.delete('/api/pro/devices/:id', requireProAuth, requirePerm('canManageDevices'), (req: AuthedProRequest, res) => {
    const ok = deleteOrganizationDevice(req.proOrg!.id, String(req.params.id || ''));
    if (!ok) {
      res.status(404).json({ error: 'Cihaz bulunamadı.' });
      return;
    }
    pushOrgEvent(req.proOrg!.id, 'workspace-changed', { reason: 'device' });
    res.json({ ok: true });
  });

  app.post('/api/pro/devices/:id/saved-password', requireProAuth, (req: AuthedProRequest, res) => {
    const actorPerms = resolveUserPermissions(req.proUser!);
    const orgId = req.proOrg!.id;
    const allFolders = listOrganizationFolders(orgId);
    const allDevices = listOrganizationDevices(orgId);
    const device = allDevices.find((d) => d.id === String(req.params.id || ''));
    if (!device) {
      res.status(404).json({ error: 'Cihaz bulunamadı.' });
      return;
    }
    if (!canUserAccessDevice(req.proUser!, device, allFolders)) {
      res.status(403).json({ error: 'Bu cihaza erişim yetkiniz bulunmuyor.' });
      return;
    }
    if (device.isService && !actorPerms.canConnectServices) {
      res.status(403).json({ error: 'Servis kurulu cihazlara bağlanma yetkiniz bulunmuyor.' });
      return;
    }
    if (!actorPerms.canUseSavedPassword) {
      res.status(403).json({ error: 'Kayıtlı şifre ile doğrudan bağlanma yetkiniz bulunmuyor.' });
      return;
    }
    res.json({
      unattendedPassword: decryptSecret(device.encryptedPassword) || null,
    });
  });

  app.post('/api/pro/enroll-links', requireProAuth, requirePerm('canManageLinks'), (req: AuthedProRequest, res) => {
    const actorPerms = resolveUserPermissions(req.proUser!);
    const body = req.body as {
      folderId?: string;
      customerName?: string;
      machineAlias?: string;
      installType?: 'exe' | 'service';
      presetPassword?: string;
      expiresInHours?: number;
    };
    if (!body?.machineAlias?.trim()) {
      res.status(400).json({ error: 'Makine adı zorunludur.' });
      return;
    }
    const installType = body.installType === 'service' ? 'service' : 'exe';
    if (installType === 'service') {
      if (!actorPerms.canCreateServiceLinks) {
        res.status(403).json({ error: 'Servis kurulum linki oluşturma yetkiniz bulunmuyor.' });
        return;
      }
      if (!body.presetPassword?.trim() || body.presetPassword.trim().length < 4) {
        res.status(400).json({ error: 'Servis kurulum linki için en az 4 karakterli şifre zorunludur.' });
        return;
      }
    }
    const folders = listOrganizationFolders(req.proOrg!.id);
    let folder = body.folderId ? folders.find((f) => f.id === body.folderId) : undefined;
    if (!folder) {
      folder = ensureFolder({
        organizationId: req.proOrg!.id,
        name: body.customerName?.trim() || 'Genel',
      });
    }
    const link = createProEnrollLink({
      organizationId: req.proOrg!.id,
      folderId: folder.id,
      customerName: folder.name,
      machineAlias: body.machineAlias,
      installType,
      presetPassword: body.presetPassword,
      callbackUrl: req.proOrg!.webhookUrl || undefined,
      callbackSecret: req.proOrg!.webhookSecret || undefined,
      expiresInHours: body.expiresInHours,
    });
    const origin = deps.getPublicOrigin(req);
    pushOrgEvent(req.proOrg!.id, 'workspace-changed', { reason: 'link' });
    res.json({
      code: link.code,
      folderId: link.folderId,
      customerName: link.customerName,
      machineAlias: link.machineAlias,
      installType: link.installType || 'exe',
      downloadUrl: `${origin}/d/${link.code}`,
      expiresAt: link.expiresAt,
    });
  });

  app.delete('/api/pro/enroll-links/:code', requireProAuth, requirePerm('canManageLinks'), (req: AuthedProRequest, res) => {
    const ok = deleteProEnrollLink(req.proOrg!.id, String(req.params.code || ''));
    if (!ok) {
      res.status(404).json({ error: 'İndirme linki bulunamadı.' });
      return;
    }
    pushOrgEvent(req.proOrg!.id, 'workspace-changed', { reason: 'link' });
    res.json({ ok: true });
  });

  // Ekip / Kullanıcı Yönetimi
  app.get('/api/pro/users', requireProAuth, (req: AuthedProRequest, res) => {
    const perms = resolveUserPermissions(req.proUser!);
    if (!perms.canManageTeam && !perms.canManagePermissions) {
      res.status(403).json({ error: 'Ekip veya yetki listesini görüntüleme yetkiniz yok.' });
      return;
    }
    const users = listOrganizationUsers(req.proOrg!.id).map(sanitizeUser);
    res.json({ users });
  });

  app.post('/api/pro/users', requireProAuth, requirePerm('canManageTeam'), (req: AuthedProRequest, res) => {
    const body = req.body as {
      email?: string;
      fullName?: string;
      password?: string;
      role?: ProUserRole;
      allowedFolderIds?: string[];
      allowedDeviceIds?: string[];
      canUseSavedPassword?: boolean;
      permissions?: Partial<ProUserPermissions>;
    };
    if (!body?.email?.trim() || !body?.password || body.password.length < 6) {
      res.status(400).json({ error: 'Geçerli e-posta ve en az 6 karakterli şifre zorunludur.' });
      return;
    }
    if (body.role === 'superadmin' && !isSuperAdminRole(req.proUser!.role)) {
      res.status(403).json({ error: 'Süper Admin rolünde kullanıcıyı yalnızca Süper Admin oluşturabilir.' });
      return;
    }
    try {
      const created = createOrganizationUser({
        organizationId: req.proOrg!.id,
        email: body.email,
        fullName: body.fullName || body.email,
        password: body.password,
        role: body.role || 'agent',
        allowedFolderIds: body.allowedFolderIds,
        allowedDeviceIds: body.allowedDeviceIds,
        canUseSavedPassword: body.canUseSavedPassword,
        permissions: body.permissions,
      });
      res.json({ user: sanitizeUser(created) });
    } catch (err) {
      res.status(409).json({ error: err instanceof Error ? err.message : 'Kullanıcı oluşturulamadı.' });
    }
  });

  app.patch('/api/pro/users/:id', requireProAuth, (req: AuthedProRequest, res) => {
    const actorPerms = resolveUserPermissions(req.proUser!);
    if (!actorPerms.canManageTeam && !actorPerms.canManagePermissions) {
      res.status(403).json({ error: 'Kullanıcı veya yetki düzenleme izniniz yok.' });
      return;
    }
    const targetId = String(req.params.id || '');
    const targetUser = listOrganizationUsers(req.proOrg!.id).find((u) => u.id === targetId);
    if (!targetUser) {
      res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
      return;
    }
    if (isSuperAdminRole(targetUser.role) && !isSuperAdminRole(req.proUser!.role)) {
      res.status(403).json({ error: 'Admin kullanıcılar Süper Admin hesabını veya yetkilerini değiştiremez.' });
      return;
    }
    const body = req.body as {
      fullName?: string;
      role?: ProUserRole;
      isActive?: boolean;
      password?: string;
      allowedFolderIds?: string[];
      allowedDeviceIds?: string[];
      canUseSavedPassword?: boolean;
      permissions?: Partial<ProUserPermissions>;
    };
    if (body?.role === 'superadmin' && !isSuperAdminRole(req.proUser!.role)) {
      res.status(403).json({ error: 'Süper Admin rolünü yalnızca Süper Admin atayabilir.' });
      return;
    }
    if (
      (body?.permissions !== undefined ||
        body?.canUseSavedPassword !== undefined ||
        body?.allowedFolderIds !== undefined ||
        body?.allowedDeviceIds !== undefined) &&
      !actorPerms.canManagePermissions
    ) {
      res.status(403).json({ error: 'Erişim yetkilerini düzenleme izniniz yok.' });
      return;
    }
    if (targetUser.role === 'admin' && body?.permissions && !isSuperAdminRole(req.proUser!.role)) {
      res.status(403).json({ error: 'Admin rolündeki kullanıcıların yetkilerini yalnızca Süper Admin değiştirebilir.' });
      return;
    }
    const updated = updateOrganizationUser(req.proOrg!.id, targetId, body || {});
    if (!updated) {
      res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
      return;
    }
    pushOrgEvent(req.proOrg!.id, 'workspace-changed', { reason: 'user-acl' });
    res.json({ user: sanitizeUser(updated) });
  });

  app.delete('/api/pro/users/:id', requireProAuth, requirePerm('canManageTeam'), (req: AuthedProRequest, res) => {
    const targetId = String(req.params.id || '');
    const targetUser = listOrganizationUsers(req.proOrg!.id).find((u) => u.id === targetId);
    if (!targetUser) {
      res.status(404).json({ error: 'Kullanıcı bulunamadı.' });
      return;
    }
    if (isSuperAdminRole(targetUser.role)) {
      res.status(403).json({ error: 'Süper Admin veya kurucu hesap silinemez.' });
      return;
    }
    const ok = deleteOrganizationUser(req.proOrg!.id, targetId);
    if (!ok) {
      res.status(400).json({ error: 'Kullanıcı silinemedi.' });
      return;
    }
    res.json({ ok: true });
  });

  // Organizasyon Entegrasyon Ayarları (API Key & Webhook)
  app.get('/api/pro/org/integration', requireProAuth, requirePerm('canManageIntegration'), (req: AuthedProRequest, res) => {
    const org = getOrganizationById(req.proOrg!.id)!;
    res.json({
      organizationId: org.id,
      name: org.name,
      apiKey: org.apiKey,
      webhookUrl: org.webhookUrl,
      webhookSecret: org.webhookSecret,
    });
  });

  app.patch('/api/pro/org/integration', requireProAuth, requirePerm('canManageIntegration'), (req: AuthedProRequest, res) => {
    const body = req.body as { name?: string; webhookUrl?: string; webhookSecret?: string; rotateApiKey?: boolean };
    if (typeof body?.webhookUrl === 'string' && body.webhookUrl.trim()) {
      const check = validateWebhookUrl(body.webhookUrl);
      if (!check.ok) {
        res.status(400).json({ error: check.error || 'Geçersiz Webhook URL.' });
        return;
      }
    }
    const updated = updateOrganizationIntegration(req.proOrg!.id, body || {});
    if (!updated) {
      res.status(404).json({ error: 'Organizasyon bulunamadı.' });
      return;
    }
    res.json({
      organizationId: updated.id,
      name: updated.name,
      apiKey: updated.apiKey,
      webhookUrl: updated.webhookUrl,
      webhookSecret: updated.webhookSecret,
    });
  });

  app.post('/api/pro/org/integration/test', requireProAuth, requirePerm('canManageIntegration'), async (req: AuthedProRequest, res) => {
    const org = getOrganizationById(req.proOrg!.id)!;
    const body = req.body as { webhookUrl?: string; webhookSecret?: string };
    const targetUrl = (body?.webhookUrl ?? org.webhookUrl ?? '').trim();
    const secret = (body?.webhookSecret ?? org.webhookSecret ?? org.apiKey ?? '').trim();

    if (!targetUrl) {
      res.status(400).json({ ok: false, message: 'Test etmek için önce geçerli bir Webhook URL girin.' });
      return;
    }
    const urlCheck = validateWebhookUrl(targetUrl);
    if (!urlCheck.ok) {
      res.status(400).json({ ok: false, message: urlCheck.error || 'Geçersiz Webhook URL.' });
      return;
    }

    const started = Date.now();
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (secret) {
        headers['X-AysDesk-Integration-Key'] = secret;
      }
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const upstream = await fetch(targetUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ ping: true }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const latencyMs = Date.now() - started;
      const text = await upstream.text();
      let parsedMsg = '';
      try {
        const j = JSON.parse(text) as { message?: string; error?: string };
        parsedMsg = j.message || j.error || '';
      } catch {
        parsedMsg = text.slice(0, 180);
      }

      if (upstream.ok) {
        res.json({
          ok: true,
          status: upstream.status,
          latencyMs,
          message: parsedMsg || `Bağlantı başarılı (HTTP ${upstream.status}, ${latencyMs} ms).`,
        });
      } else {
        res.json({
          ok: false,
          status: upstream.status,
          latencyMs,
          message: parsedMsg || `Hedef sunucu hata döndü (HTTP ${upstream.status}).`,
        });
      }
    } catch (err) {
      const latencyMs = Date.now() - started;
      res.json({
        ok: false,
        status: 0,
        latencyMs,
        message:
          err instanceof Error && err.name === 'AbortError'
            ? 'Bağlantı zaman aşımına uğradı (8 sn).'
            : 'Webhook adresine ulaşılamadı. Adresin sunucudan erişilebilir olduğunu kontrol edin.',
      });
    }
  });

  // =========================================================================
  // STANDART PUBLIC ENTEGRASYON API (ERP / CRM AGNOSTİK — X-AysDesk-Key)
  // =========================================================================

  const handleCreateIntegrationEnrollLink = (req: IntegrationRequest, res: Response) => {
    const org = req.integrationOrg!;
    const body = req.body as {
      code?: string;
      externalFolderId?: string;
      folderName?: string;
      externalFolderCode?: string;
      customerName?: string;
      machineAlias?: string;
      presetPassword?: string;
      callbackUrl?: string;
      callbackSecret?: string;
      expiresAt?: string;
      expiresInHours?: number;
    };
    const folderName = (body?.folderName || body?.customerName || '').trim();
    if (!folderName) {
      res.status(400).json({ error: 'folderName (veya customerName) zorunludur.' });
      return;
    }
    if (typeof body?.callbackUrl === 'string' && body.callbackUrl.trim()) {
      const check = validateWebhookUrl(body.callbackUrl);
      if (!check.ok) {
        res.status(400).json({ error: check.error || 'Geçersiz callbackUrl.' });
        return;
      }
    }
    const folder = ensureFolder({
      organizationId: org.id,
      name: folderName,
      externalId: body.externalFolderId,
      externalCode: body.externalFolderCode,
    });
    const link = createProEnrollLink({
      organizationId: org.id,
      folderId: folder.id,
      customerName: folder.name,
      machineAlias: body.machineAlias || 'Makine',
      code: body.code,
      presetPassword: body.presetPassword,
      callbackUrl: body.callbackUrl || org.webhookUrl || undefined,
      callbackSecret: body.callbackSecret || org.webhookSecret || org.apiKey,
      expiresAt: body.expiresAt,
      expiresInHours: body.expiresInHours,
    });
    const origin = deps.getPublicOrigin(req);
    const downloadUrl = `${origin}/d/${link.code}`;
    pushOrgEvent(org.id, 'workspace-changed', { reason: 'link' });
    res.json({
      code: link.code,
      folderId: folder.id,
      customerName: link.customerName,
      machineAlias: link.machineAlias,
      expiresAt: link.expiresAt,
      downloadUrl,
      downloadPageUrl: downloadUrl,
      directDownloadUrl: `${origin}/api/download/enrolled/${link.code}`,
    });
  };

  app.post('/api/v1/integration/enroll-links', requireIntegrationKey, handleCreateIntegrationEnrollLink);
  app.post('/api/integration/enroll-links', requireIntegrationKey, handleCreateIntegrationEnrollLink);

  app.post('/api/v1/integration/devices/upsert', requireIntegrationKey, (req: IntegrationRequest, res) => {
    const org = req.integrationOrg!;
    const body = req.body as {
      externalFolderId?: string;
      folderName?: string;
      externalFolderCode?: string;
      aysDeskId?: string;
      machineAlias?: string;
      unattendedPassword?: string;
      notes?: string;
    };
    const norm = normalizeAysId(body?.aysDeskId || '');
    if (norm.length !== 9) {
      res.status(400).json({ error: '9 haneli aysDeskId zorunludur.' });
      return;
    }
    const folder = ensureFolder({
      organizationId: org.id,
      name: body.folderName || 'Genel',
      externalId: body.externalFolderId,
      externalCode: body.externalFolderCode,
    });
    const device = upsertOrganizationDevice({
      organizationId: org.id,
      folderId: folder.id,
      aysDeskId: norm,
      machineAlias: body.machineAlias || norm,
      unattendedPassword: body.unattendedPassword,
      notes: body.notes,
    });
    pushOrgEvent(org.id, 'workspace-changed', { reason: 'device' });
    res.json({ ok: true, id: device.id, folderId: folder.id, aysDeskId: device.aysDeskId });
  });

  app.delete('/api/v1/integration/devices/:aysDeskId', requireIntegrationKey, (req: IntegrationRequest, res) => {
    const deleted = deleteOrganizationDevice(req.integrationOrg!.id, String(req.params.aysDeskId || ''));
    if (deleted) pushOrgEvent(req.integrationOrg!.id, 'workspace-changed', { reason: 'device' });
    res.json({ ok: true, deleted });
  });

  app.delete('/api/v1/integration/enroll-links/:code', requireIntegrationKey, (req: IntegrationRequest, res) => {
    const deleted = deleteProEnrollLink(req.integrationOrg!.id, String(req.params.code || ''));
    if (deleted) pushOrgEvent(req.integrationOrg!.id, 'workspace-changed', { reason: 'link' });
    res.json({ ok: true, deleted });
  });

  app.get('/api/v1/integration/enroll-links/:code', requireIntegrationKey, (req: IntegrationRequest, res) => {
    const code = String(req.params.code || '').trim().toUpperCase();
    const link = findOrganizationEnrollLinkByCode(req.integrationOrg!.id, code);
    if (!link) {
      res.status(404).json({ found: false });
      return;
    }
    const devices = listOrganizationDevices(req.integrationOrg!.id);
    const device = link.enrolledAysDeskId
      ? devices.find((d) => d.aysDeskId === link.enrolledAysDeskId)
      : undefined;
    res.json({
      found: true,
      code: link.code,
      usedAt: link.usedAt || null,
      enrolledAysDeskId: link.enrolledAysDeskId || null,
      machineAlias: device?.machineAlias || link.machineAlias,
      machineName: device?.machineName || null,
      windowsUser: device?.windowsUser || null,
      appVersion: device?.appVersion || null,
    });
  });

  const handlePeersStatus = (req: IntegrationRequest, res: Response) => {
    const ids = Array.isArray((req.body as { ids?: unknown })?.ids)
      ? (req.body as { ids: unknown[] }).ids.map((x) => normalizeAysId(String(x || ''))).filter(Boolean)
      : [];
    const onlineSet = deps.getOnlinePeerIds();
    const statuses: Record<string, boolean> = {};
    for (const id of ids) {
      statuses[id] = onlineSet.has(id);
    }
    res.json({ online: statuses, statuses });
  };

  app.post('/api/v1/integration/peers-status', requireIntegrationKey, handlePeersStatus);
  app.post('/api/integration/peers-status', requireIntegrationKey, handlePeersStatus);

  // Müşteri AysDesk-<CODE>.exe'yi açtığında çağrılır:
  // 1) Önce AysDesk Pro veritabanına kaydeder (ERP kapalı olsa bile çalışır!)
  // 2) Ardından tanımlı webhookUrl/callbackUrl varsa standart webhook ile bildirir
  app.post('/api/integration/enroll-device', async (req, res) => {
    const body = req.body as {
      enrollCode?: string;
      aysDeskId?: string;
      machineName?: string;
      windowsUser?: string;
      appVersion?: string;
      clientAlias?: string;
      clientPassword?: string;
      preferClientCredentials?: boolean;
    };
    const code = (body?.enrollCode || '').trim().toUpperCase();
    const aysDeskId = normalizeAysId(body?.aysDeskId || '');
    if (!code || aysDeskId.length !== 9) {
      res.status(400).json({ ok: false, error: 'Geçersiz enrollCode veya 9 haneli aysDeskId.' });
      return;
    }
    const link = getValidProEnrollLink(code);
    if (!link) {
      res.status(404).json({ ok: false, error: 'Bağlantı kodu geçersiz veya süresi dolmuş.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const presetPassword = decryptSecret(link.presetPasswordEncrypted) || '';
    const preferClient = Boolean(body.preferClientCredentials);
    const clientAlias = (body.clientAlias || '').trim();
    const clientPassword = (body.clientPassword || '').trim();

    const effectiveAlias =
      preferClient && clientAlias
        ? clientAlias
        : (link.machineAlias || clientAlias || body.machineName || aysDeskId);
    const effectivePassword =
      preferClient && clientPassword
        ? clientPassword
        : (presetPassword || clientPassword);

    // 1) AysDesk Pro veritabanına anında kaydet
    const savedDevice = upsertOrganizationDevice({
      organizationId: link.organizationId,
      folderId: link.folderId,
      aysDeskId,
      machineAlias: effectiveAlias,
      machineName: body.machineName,
      windowsUser: body.windowsUser,
      appVersion: body.appVersion,
      unattendedPassword: effectivePassword || undefined,
      updatePassword: Boolean(effectivePassword),
      isService: link.installType === 'service',
      enrolledAt: nowIso,
    });
    markProEnrollLinkUsed(link.code, aysDeskId);

    // 2) Harici ERP/CRM webhook bildirimi (varsa)
    let resolvedAlias = savedDevice.machineAlias;
    let resolvedPassword = effectivePassword;
    let resolvedCustomer = link.customerName;

    const org = getOrganizationById(link.organizationId);
    const webhookUrl = link.callbackUrl || org?.webhookUrl || '';
    const webhookSecret = link.callbackSecret || org?.webhookSecret || org?.apiKey || '';

    if (webhookUrl) {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (webhookSecret) {
        headers['X-AysDesk-Integration-Key'] = webhookSecret;
      }
      const upstream = await postWebhookWithRetry(webhookUrl, headers, {
        enrollCode: link.code,
        aysDeskId,
        machineAlias: effectiveAlias,
        unattendedPassword: effectivePassword || undefined,
        preferClientValues: preferClient,
        machineName: body.machineName || '',
        windowsUser: body.windowsUser || '',
        appVersion: body.appVersion || '',
      });
      if (upstream && upstream.ok) {
        const data = (await upstream.json().catch(() => ({}))) as {
          customerName?: string;
          machineAlias?: string;
          unattendedPassword?: string;
        };
        if (data.customerName) resolvedCustomer = data.customerName;
        if (!preferClient && data.machineAlias) resolvedAlias = data.machineAlias;
        if (!preferClient && data.unattendedPassword) {
          resolvedPassword = data.unattendedPassword;
          upsertOrganizationDevice({
            organizationId: link.organizationId,
            folderId: link.folderId,
            aysDeskId,
            machineAlias: resolvedAlias,
            unattendedPassword: resolvedPassword,
            updatePassword: true,
          });
        }
      }
    }

    pushOrgEvent(link.organizationId, 'workspace-changed', { reason: 'enroll', aysDeskId });

    res.json({
      ok: true,
      customerName: resolvedCustomer,
      machineAlias: resolvedAlias,
      unattendedPassword: resolvedPassword,
    });
  });

  // Servis olarak kurulan cihazların şifre değiştirdiğinde organizasyona her zaman otomatik set etmesi
  app.post('/api/public/service-password', async (req, res) => {
    const body = req.body as {
      enrollCode?: string;
      aysDeskId?: string;
      unattendedPassword?: string;
      machineAlias?: string;
    };
    const code = (body?.enrollCode || '').trim().toUpperCase();
    const aysDeskId = normalizeAysId(body?.aysDeskId || '');
    const nextPassword = (body?.unattendedPassword || '').trim();
    if (!code || aysDeskId.length !== 9) {
      res.status(400).json({ ok: false, error: 'Geçersiz enrollCode veya 9 haneli aysDeskId.' });
      return;
    }
    const link = findEnrollLinkByCodeAnyTime(code);
    if (!link) {
      res.status(404).json({ ok: false, error: 'Bağlantı kodu bulunamadı.' });
      return;
    }
    const existingDevice = findOrganizationDeviceByAysDeskId(link.organizationId, aysDeskId);
    const matchesUsedLink = link.enrolledAysDeskId === aysDeskId;
    if (!existingDevice && !matchesUsedLink) {
      if (Date.parse(link.expiresAt) <= Date.now()) {
        res.status(403).json({ ok: false, error: 'Bu cihaz bu kurulum linkiyle eşleşmiyor.' });
        return;
      }
    }

    const updated = existingDevice
      ? updateOrganizationDevice(link.organizationId, existingDevice.id, {
          unattendedPassword: nextPassword || undefined,
          updatePassword: true,
          machineAlias: body.machineAlias?.trim() || undefined,
        })
      : upsertOrganizationDevice({
          organizationId: link.organizationId,
          folderId: link.folderId,
          aysDeskId,
          machineAlias: body.machineAlias?.trim() || link.machineAlias || aysDeskId,
          unattendedPassword: nextPassword || undefined,
          updatePassword: true,
        });

    pushOrgEvent(link.organizationId, 'workspace-changed', { reason: 'device-password' });
    if (nextPassword) {
      await hub.syncHostPasswordToOrg(link.organizationId, aysDeskId, nextPassword, updated?.machineAlias);
    }

    res.json({
      ok: true,
      customerName: link.customerName,
      machineAlias: updated?.machineAlias || link.machineAlias,
    });
  });

  const hub: ProRealtimeHub = {
    notifyPeerStatus: (aysDeskId: string, online: boolean) => {
      const orgIds = findOrganizationIdsByAysDeskId(aysDeskId);
      if (orgIds.length === 0) return;
      deps.broadcastProPeerStatus?.(orgIds, aysDeskId, online);
      for (const orgId of orgIds) {
        pushOrgEvent(orgId, 'peer-status', { aysDeskId, online });
      }
    },
    syncHostPasswordToOrg: async (
      orgId: string,
      aysDeskId: string,
      password: string,
      machineAlias?: string,
    ) => {
      const cleanPass = (password || '').trim();
      const norm = normalizeAysId(aysDeskId);
      if (!cleanPass || norm.length !== 9) return;

      const existing = findOrganizationDeviceByAysDeskId(orgId, norm);
      const folderId =
        existing?.folderId ||
        ensureFolder({
          organizationId: orgId,
          name: 'Genel',
        }).id;

      const resolvedAlias = existing?.machineAlias || (machineAlias || '').trim() || norm;
      upsertOrganizationDevice({
        organizationId: orgId,
        folderId,
        aysDeskId: norm,
        machineAlias: resolvedAlias,
        unattendedPassword: cleanPass,
        updatePassword: true,
      });
      pushOrgEvent(orgId, 'workspace-changed', { reason: 'password-sync', aysDeskId: norm });

      const org = getOrganizationById(orgId);
      const webhookUrl = (org?.webhookUrl || '').trim();
      const webhookSecret = (org?.webhookSecret || org?.apiKey || '').trim();
      if (webhookUrl) {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (webhookSecret) headers['X-AysDesk-Integration-Key'] = webhookSecret;
        await postWebhookWithRetry(webhookUrl, headers, {
          syncOnly: true,
          aysDeskId: norm,
          machineAlias: resolvedAlias,
          unattendedPassword: cleanPass,
        });
      }
    },
    notifyConnectionLog: (orgId: string) => {
      pushOrgEvent(orgId, 'workspace-changed', { reason: 'connection-log' });
    },
  };
  return hub;
}
