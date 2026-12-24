import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  CornerDownRight,
  Download,
  Eye,
  EyeOff,
  Folder,
  FolderPlus,
  KeyRound,
  Link2,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Webhook,
  X,
} from 'lucide-react';

type ProUserRole = 'owner' | 'superadmin' | 'admin' | 'agent';

interface ProUserPermissions {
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

const DEFAULT_ALL_PERMS: ProUserPermissions = {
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

const DEFAULT_AGENT_PERMS: ProUserPermissions = {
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

const PERMISSION_LABELS: Array<{ key: keyof ProUserPermissions; label: string; desc: string }> = [
  {
    key: 'canUseSavedPassword',
    label: 'Kayıtlı şifre ile doğrudan bağlan',
    desc: 'Şifresi kayıtlı cihazlara onay beklemeden doğrudan bağlanabilir.',
  },
  {
    key: 'canViewSavedPasswords',
    label: 'Kayıtlı şifreleri görüntüle ve düzenle',
    desc: 'Cihaz şifrelerini düz metin olarak görebilir ve değiştirebilir.',
  },
  {
    key: 'canConnectServices',
    label: 'Servis kurulu cihazlara bağlan',
    desc: 'Windows servisi olarak kurulu sunuculara bağlantı kurabilir.',
  },
  {
    key: 'canManageLinks',
    label: 'İndirme linkleri oluştur ve sil',
    desc: 'Müşteri kurulum linki üretebilir ve mevcut linkleri silebilir.',
  },
  {
    key: 'canCreateServiceLinks',
    label: 'Servis kurulum linki oluştur',
    desc: 'Windows servisi kurulum linki üretebilir (şifre zorunlu).',
  },
  {
    key: 'canManageDevices',
    label: 'Klasör ve cihazları yönet',
    desc: 'Müşteri klasörü ve cihaz ekleyebilir, düzenleyebilir ve silebilir.',
  },
  {
    key: 'canViewLogs',
    label: 'Bağlantı geçmişini görüntüle',
    desc: 'Tüm ekibin bağlantı kayıtlarını ve sürelerini inceleyebilir.',
  },
  {
    key: 'canManageTeam',
    label: 'Ekip ve kullanıcı hesaplarını yönet',
    desc: 'Yeni kullanıcı açabilir, düzenleyebilir ve silebilir.',
  },
  {
    key: 'canManagePermissions',
    label: 'Erişim yetkilerini düzenle',
    desc: 'Kullanıcıların klasör, cihaz ve modül yetkilerini değiştirebilir.',
  },
  {
    key: 'canManageIntegration',
    label: 'API ve Webhook entegrasyonunu yönet',
    desc: 'Entegrasyon anahtarı ve webhook ayarlarını görüntüleyip güncelleyebilir.',
  },
];

interface ProUserInfo {
  id: string;
  organizationId: string;
  email: string;
  fullName: string;
  role: ProUserRole;
  isActive: boolean;
  allowedFolderIds?: string[];
  allowedDeviceIds?: string[];
  canUseSavedPassword?: boolean;
  permissions?: Partial<ProUserPermissions>;
  createdAt: string;
  lastLoginAt?: string | null;
}

interface ProOrgInfo {
  id: string;
  name: string;
  slug: string;
}

interface ProDeviceItem {
  id: string;
  folderId: string;
  aysDeskId: string;
  machineAlias: string;
  machineName?: string | null;
  windowsUser?: string | null;
  appVersion?: string | null;
  hasPassword?: boolean;
  unattendedPassword?: string | null;
  notes?: string | null;
  isService?: boolean;
  online: boolean;
  lastEnrolledAt?: string | null;
  lastConnectedAt?: string | null;
}

interface ProFolderItem {
  id: string;
  parentId?: string | null;
  name: string;
  externalId?: string | null;
  externalCode?: string | null;
  devices: ProDeviceItem[];
}

interface ProEnrollLinkItem {
  code: string;
  folderId: string;
  customerName: string;
  machineAlias: string;
  installType?: 'exe' | 'service';
  downloadUrl: string;
  expiresAt: string;
  usedAt?: string | null;
  enrolledAysDeskId?: string | null;
  createdAt: string;
}

interface ProIntegrationInfo {
  organizationId: string;
  name: string;
  apiKey: string;
  webhookUrl: string;
  webhookSecret: string;
}

interface ProConnectionLogItem {
  id: string;
  sessionId: string;
  proUserId?: string;
  proUserName?: string;
  proUserEmail?: string;
  callerAysId: string;
  callerName: string;
  targetAysId: string;
  targetName?: string;
  deviceAlias?: string;
  customerFolderName?: string;
  authMethod: 'password' | 'approval';
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
}

function formatDurationTr(sec: number): string {
  const s = Math.max(0, Math.round(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h} sa ${m} dk`;
  if (m > 0) return `${m} dk ${rem} sn`;
  return `${rem} sn`;
}

interface ProSession {
  token: string;
  user: ProUserInfo;
  organization: ProOrgInfo;
}

const SESSION_KEY = 'aysdesk_pro_session_v1';

function loadProSession(): ProSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ProSession>;
    if (parsed?.token && parsed?.user && parsed?.organization) {
      return parsed as ProSession;
    }
  } catch {
    // ignore
  }
  return null;
}

function saveProSession(s: ProSession | null): void {
  try {
    if (!s) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    window.dispatchEvent(new CustomEvent('ays:pro-session-changed', { detail: s }));
  } catch {
    // ignore
  }
}

function formatCode(id: string): string {
  const d = (id || '').replace(/\D/g, '');
  return d.length === 9 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 9)}` : id;
}

interface ProWorkspacePageProps {
  apiBaseUrl?: string;
  latestVersion?: string;
  hasTemplateExe?: boolean;
  isDesktopPro?: boolean;
  easyMode?: boolean;
  onToggleEasyMode?: () => void;
  pinned?: boolean;
  onTogglePin?: () => void;
  onGoHome?: () => void;
  onConnect: (aysDeskId: string, password?: string, label?: string) => void;
}

type ProSection = 'devices' | 'links' | 'logs' | 'team' | 'permissions' | 'integration';

export const ProWorkspacePage: React.FC<ProWorkspacePageProps> = ({
  apiBaseUrl = '',
  latestVersion,
  hasTemplateExe,
  isDesktopPro = false,
  easyMode = false,
  onToggleEasyMode,
  pinned = false,
  onTogglePin,
  onGoHome,
  onConnect,
}) => {
  const api = apiBaseUrl
    .replace(/^wss:\/\//i, 'https://')
    .replace(/^ws:\/\//i, 'http://')
    .replace(/\/+$/, '');
  const [session, setSession] = useState<ProSession | null>(() => loadProSession());
  const [email, setEmail] = useState('');
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [regOrgName, setRegOrgName] = useState('');
  const [regFullName, setRegFullName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPasswordConfirm, setRegPasswordConfirm] = useState('');
  const [regAcceptedTerms, setRegAcceptedTerms] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showRegPass, setShowRegPass] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [directCode, setDirectCode] = useState('');

  const [section, setSection] = useState<ProSection>('devices');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [folders, setFolders] = useState<ProFolderItem[]>([]);
  const [recentLinks, setRecentLinks] = useState<ProEnrollLinkItem[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [loadingWs, setLoadingWs] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Yeni klasör / alt klasör / cihaz / link formları
  const [newFolderName, setNewFolderName] = useState('');
  const [expandedFolderIds, setExpandedFolderIds] = useState<Record<string, boolean>>({});
  const [subFolderParentId, setSubFolderParentId] = useState<string | null>(null);
  const [subFolderName, setSubFolderName] = useState('');
  const [showAddDevice, setShowAddDevice] = useState(false);
  const [devAysId, setDevAysId] = useState('');
  const [devAlias, setDevAlias] = useState('');
  const [devPass, setDevPass] = useState('');
  const [devNotes, setDevNotes] = useState('');

  const [editDeviceModal, setEditDeviceModal] = useState<{
    id: string;
    folderId: string;
    aysDeskId: string;
    machineAlias: string;
    unattendedPassword: string;
    updatePassword: boolean;
    notes: string;
  } | null>(null);
  const [revealedDeviceIds, setRevealedDeviceIds] = useState<Record<string, boolean>>({});
  const [connectPromptDevice, setConnectPromptDevice] = useState<{
    device: ProDeviceItem;
    folderName: string;
  } | null>(null);

  const [linkCustomerName, setLinkCustomerName] = useState('');
  const [linkFolderId, setLinkFolderId] = useState('');
  const [linkAlias, setLinkAlias] = useState('');
  const [linkPass, setLinkPass] = useState('');
  const [linkInstallType, setLinkInstallType] = useState<'exe' | 'service'>('exe');
  const [createLinkModalOpen, setCreateLinkModalOpen] = useState(false);
  const [createdLinkUrl, setCreatedLinkUrl] = useState<string | null>(null);
  const [permFlags, setPermFlags] = useState<ProUserPermissions>({ ...DEFAULT_AGENT_PERMS });
  const [folderPanelWidth, setFolderPanelWidth] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('aysdesk_pro_folder_width'));
      if (Number.isFinite(saved) && saved >= 180 && saved <= 480) return saved;
    } catch {
      // ignore
    }
    return 240;
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Ekip yönetimi
  const [users, setUsers] = useState<ProUserInfo[]>([]);
  const [connectionLogs, setConnectionLogs] = useState<ProConnectionLogItem[]>([]);
  const [logUserFilter, setLogUserFilter] = useState('');
  const [logMethodFilter, setLogMethodFilter] = useState<'' | 'password' | 'approval'>('');
  const [logSearch, setLogSearch] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState<'agent' | 'admin' | 'superadmin'>('agent');
  const [teamError, setTeamError] = useState<string | null>(null);
  const [resetPassUserId, setResetPassUserId] = useState<string | null>(null);
  const [resetPassValue, setResetPassValue] = useState('');
  const [aclModalUser, setAclModalUser] = useState<{
    user: ProUserInfo;
    allowedFolderIds: string[];
    allowedDeviceIds: string[];
  } | null>(null);
  const [aclExpandedFolders, setAclExpandedFolders] = useState<Record<string, boolean>>({});
  const [createUserModalOpen, setCreateUserModalOpen] = useState(false);
  const [savingAcl, setSavingAcl] = useState(false);
  const [permUserId, setPermUserId] = useState<string>('');
  const [permFolderIds, setPermFolderIds] = useState<string[]>([]);
  const [permDeviceIds, setPermDeviceIds] = useState<string[]>([]);
  const [editUserModal, setEditUserModal] = useState<{
    user: ProUserInfo;
    fullName: string;
    role: 'agent' | 'admin' | 'superadmin';
    isActive: boolean;
    newPassword: string;
  } | null>(null);
  const [savingEditUser, setSavingEditUser] = useState(false);
  const [deleteAccountModalOpen, setDeleteAccountModalOpen] = useState(false);
  const [deleteAccountPassword, setDeleteAccountPassword] = useState('');
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(null);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const onForceLogout = () => {
      handleLogout();
    };
    window.addEventListener('aysdesk:pro-force-logout', onForceLogout);
    return () => window.removeEventListener('aysdesk:pro-force-logout', onForceLogout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isSuperAdmin = session?.user.role === 'owner' || session?.user.role === 'superadmin';
  const actorPerms: ProUserPermissions = useMemo(() => {
    const u = session?.user;
    if (!u) return { ...DEFAULT_AGENT_PERMS };
    if (u.role === 'owner' || u.role === 'superadmin') return { ...DEFAULT_ALL_PERMS };
    const base = u.role === 'admin' ? DEFAULT_ALL_PERMS : DEFAULT_AGENT_PERMS;
    return {
      ...base,
      ...(u.permissions || {}),
      canUseSavedPassword: u.permissions?.canUseSavedPassword ?? (u.role === 'admin' ? true : Boolean(u.canUseSavedPassword)),
    };
  }, [session?.user]);
  const isAdmin = isSuperAdmin || session?.user.role === 'admin';

  useEffect(() => {
    const manageableUsers = users.filter((u) =>
      isSuperAdmin ? u.role === 'admin' || u.role === 'agent' : u.role === 'agent',
    );
    if (manageableUsers.length === 0) {
      setPermUserId('');
      setPermFolderIds([]);
      setPermDeviceIds([]);
      setPermFlags({ ...DEFAULT_AGENT_PERMS });
      return;
    }
    const selected = manageableUsers.find((u) => u.id === permUserId) || manageableUsers[0];
    if (selected.id !== permUserId) {
      setPermUserId(selected.id);
    }
    setPermFolderIds(selected.allowedFolderIds || []);
    setPermDeviceIds(selected.allowedDeviceIds || []);
    const base = selected.role === 'admin' ? DEFAULT_ALL_PERMS : DEFAULT_AGENT_PERMS;
    setPermFlags({
      ...base,
      ...(selected.permissions || {}),
      canUseSavedPassword:
        selected.permissions?.canUseSavedPassword ??
        (selected.role === 'admin' ? true : Boolean(selected.canUseSavedPassword)),
    });
  }, [users, permUserId, isSuperAdmin]);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3200);
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      notify('Panoya kopyalandı.');
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const authHeaders = (tok?: string): Record<string, string> => ({
    Authorization: `Bearer ${tok || session?.token || ''}`,
    'Content-Type': 'application/json',
  });

  const loadWorkspace = async (active: ProSession, silent = false) => {
    if (!silent) setLoadingWs(true);
    try {
      const res = await fetch(`${api}/api/pro/workspace`, { headers: authHeaders(active.token) });
      if (res.status === 401) {
        saveProSession(null);
        setSession(null);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as {
        folders: ProFolderItem[];
        recentLinks: ProEnrollLinkItem[];
      };
      setFolders(data.folders || []);
      setRecentLinks(data.recentLinks || []);
      if ((data.folders || []).length > 0 && !selectedFolderId) {
        setSelectedFolderId(data.folders[0].id);
      }
    } finally {
      if (!silent) setLoadingWs(false);
    }
  };

  // Entegrasyon
  const [integration, setIntegration] = useState<ProIntegrationInfo | null>(null);
  const [editWebhookUrl, setEditWebhookUrl] = useState('');
  const [editWebhookSecret, setEditWebhookSecret] = useState('');
  const [testingIntegration, setTestingIntegration] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string; status?: number; latencyMs?: number } | null>(null);

  const loadTeam = async (active: ProSession) => {
    const res = await fetch(`${api}/api/pro/users`, { headers: authHeaders(active.token) });
    if (res.ok) {
      const data = (await res.json()) as { users: ProUserInfo[] };
      setUsers(data.users || []);
    }
  };

  const loadLogs = async (active: ProSession) => {
    const res = await fetch(`${api}/api/pro/logs?limit=200`, { headers: authHeaders(active.token) });
    if (res.ok) {
      const data = (await res.json()) as { logs: ProConnectionLogItem[] };
      setConnectionLogs(data.logs || []);
    }
  };

  const loadIntegration = async (active: ProSession) => {
    const res = await fetch(`${api}/api/pro/org/integration`, { headers: authHeaders(active.token) });
    if (res.ok) {
      const data = (await res.json()) as ProIntegrationInfo;
      setIntegration(data);
      setEditWebhookUrl(data.webhookUrl || '');
      setEditWebhookSecret(data.webhookSecret || '');
    }
  };

  useEffect(() => {
    if (!session) return;
    if (isDesktopPro && !api) return;
    if (section === 'logs' && !actorPerms.canViewLogs) setSection('devices');
    if (section === 'team' && !actorPerms.canManageTeam) setSection('devices');
    if (section === 'permissions' && !actorPerms.canManagePermissions) setSection('devices');
    if (section === 'integration' && !actorPerms.canManageIntegration) setSection('devices');
    loadWorkspace(session);
    if (actorPerms.canManageTeam || actorPerms.canManagePermissions) loadTeam(session);
    if (actorPerms.canViewLogs) loadLogs(session);
    if (actorPerms.canManageIntegration) loadIntegration(session);

    const applyPeerStatus = (aysDeskId?: string, online?: boolean) => {
      if (!aysDeskId || typeof online !== 'boolean') return;
      setFolders((prev) =>
        prev.map((f) => {
          if (!f.devices.some((d) => d.aysDeskId === aysDeskId)) return f;
          return {
            ...f,
            devices: f.devices.map((d) =>
              d.aysDeskId === aysDeskId ? { ...d, online } : d,
            ),
          };
        }),
      );
    };

    if (isDesktopPro) {
      // Masaüstü Pro: ayrı bağlantı açmadan mevcut tek WebSocket kanalından anlık olayları dinler (sıfır polling)
      const onPeerStatus = (ev: Event) => {
        const d = (ev as CustomEvent<{ aysDeskId?: string; online?: boolean }>).detail;
        applyPeerStatus(d?.aysDeskId, d?.online);
      };
      const onWorkspaceChanged = () => {
        void loadWorkspace(session, true);
        if (isAdmin) void loadLogs(session);
      };
      const onWsSync = () => {
        void loadWorkspace(session, true);
        if (isAdmin) void loadLogs(session);
      };
      const onRefreshReq = () => {
        void loadWorkspace(session, false);
        if (isAdmin) {
          void loadTeam(session);
          void loadLogs(session);
        }
      };
      const onLogoutReq = () => {
        saveProSession(null);
        setSession(null);
      };
      window.addEventListener('ays:pro-peer-status', onPeerStatus);
      window.addEventListener('ays:pro-workspace-changed', onWorkspaceChanged);
      window.addEventListener('ays:pro-ws-sync', onWsSync);
      window.addEventListener('ays:pro-refresh', onRefreshReq);
      window.addEventListener('ays:pro-logout', onLogoutReq);
      return () => {
        window.removeEventListener('ays:pro-peer-status', onPeerStatus);
        window.removeEventListener('ays:pro-workspace-changed', onWorkspaceChanged);
        window.removeEventListener('ays:pro-ws-sync', onWsSync);
        window.removeEventListener('ays:pro-refresh', onRefreshReq);
        window.removeEventListener('ays:pro-logout', onLogoutReq);
      };
    }

    // Web Pro: SSE kanalı (yeniden bağlandığında kaçırılan olaylar için tek seferlik tazeleme)
    let es: EventSource | null = null;
    let connectedOnce = false;
    try {
      const sseUrl = `${api}/api/pro/events?token=${encodeURIComponent(session.token)}`;
      es = new EventSource(sseUrl);
      es.addEventListener('ready', () => {
        if (connectedOnce) {
          void loadWorkspace(session, true);
        }
        connectedOnce = true;
      });
      es.addEventListener('peer-status', (ev) => {
        try {
          const data = JSON.parse((ev as MessageEvent).data) as { aysDeskId?: string; online?: boolean };
          applyPeerStatus(data.aysDeskId, data.online);
        } catch {
          // ignore malformed event
        }
      });
      es.addEventListener('workspace-changed', () => {
        void loadWorkspace(session, true);
        if (isAdmin) void loadLogs(session);
      });
    } catch {
      // EventSource desteklenmiyorsa manuel Yenile çalışmaya devam eder
    }

    return () => {
      es?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.token, api]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!email.trim() || !password) {
      setLoginError('E-posta ve şifre zorunludur.');
      return;
    }
    setLoginLoading(true);
    try {
      const res = await fetch(`${api}/api/pro/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<ProSession> & { error?: string };
      if (!res.ok || !data.token || !data.user || !data.organization) {
        setLoginError(data.error || 'Giriş başarısız.');
        return;
      }
      const next: ProSession = {
        token: data.token,
        user: data.user,
        organization: data.organization,
      };
      saveProSession(next);
      setSession(next);
      setPassword('');
    } catch {
      setLoginError('AysDesk Professional sunucusuna ulaşılamadı.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    const phoneDigits = regPhone.replace(/\D/g, '');
    if (!regOrgName.trim() || !regFullName.trim() || !regEmail.trim() || !regPassword) {
      setRegError('Organizasyon adı, ad soyad, e-posta ve şifre zorunludur.');
      return;
    }
    if (phoneDigits.length < 10) {
      setRegError('Geçerli bir telefon numarası girin (en az 10 hane).');
      return;
    }
    if (regPassword.length < 6) {
      setRegError('Şifre en az 6 karakter olmalıdır.');
      return;
    }
    if (regPassword !== regPasswordConfirm) {
      setRegError('Şifre ve şifre tekrarı birbiriyle eşleşmiyor.');
      return;
    }
    if (!regAcceptedTerms) {
      setRegError('KVKK Aydınlatma Metni ve Uygulama Kullanım Yükümlülüklerini okuyup onaylamalısınız.');
      return;
    }
    setLoginLoading(true);
    try {
      const res = await fetch(`${api}/api/pro/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationName: regOrgName.trim(),
          fullName: regFullName.trim(),
          phone: regPhone.trim(),
          email: regEmail.trim(),
          password: regPassword,
          passwordConfirm: regPasswordConfirm,
          acceptedTerms: regAcceptedTerms,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as Partial<ProSession> & { error?: string };
      if (!res.ok || !data.token || !data.user || !data.organization) {
        setRegError(data.error || 'Organizasyon oluşturulamadı.');
        return;
      }
      const next: ProSession = {
        token: data.token,
        user: data.user,
        organization: data.organization,
      };
      saveProSession(next);
      setSession(next);
      setRegisterModalOpen(false);
      setRegOrgName('');
      setRegFullName('');
      setRegPhone('');
      setRegEmail('');
      setRegPassword('');
      setRegPasswordConfirm('');
      setRegAcceptedTerms(false);
    } catch {
      setRegError('AysDesk Professional sunucusuna ulaşılamadı.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSavePermissionsPage = async () => {
    if (!session || !permUserId) return;
    setSavingAcl(true);
    try {
      const res = await fetch(`${api}/api/pro/users/${permUserId}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify({
          allowedFolderIds: permFolderIds,
          allowedDeviceIds: permDeviceIds,
          canUseSavedPassword: permFlags.canUseSavedPassword,
          permissions: permFlags,
        }),
      });
      if (res.ok) {
        await loadTeam(session);
        notify('Kullanıcı erişim yetkileri kaydedildi.');
      } else {
        notify('Yetkiler kaydedilemedi.');
      }
    } finally {
      setSavingAcl(false);
    }
  };

  const handleSaveEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !editUserModal) return;
    setSavingEditUser(true);
    try {
      const payload: Record<string, unknown> = {
        fullName: editUserModal.fullName.trim(),
      };
      if (editUserModal.user.role !== 'owner') {
        payload.role = editUserModal.role;
        payload.isActive = editUserModal.isActive;
      }
      if (editUserModal.newPassword.trim().length >= 6) {
        payload.password = editUserModal.newPassword.trim();
      }
      const res = await fetch(`${api}/api/pro/users/${editUserModal.user.id}`, {
        method: 'PATCH',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        notify(data.error || 'Kullanıcı güncellenemedi.');
        return;
      }
      setEditUserModal(null);
      await loadTeam(session);
      notify('Kullanıcı bilgileri güncellendi.');
    } finally {
      setSavingEditUser(false);
    }
  };

  const handleDeleteOwnAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setDeleteAccountError(null);
    if (!deleteAccountPassword) {
      setDeleteAccountError('İşlemi onaylamak için şifrenizi girin.');
      return;
    }
    setDeletingAccount(true);
    try {
      const res = await fetch(`${api}/api/pro/auth/account`, {
        method: 'DELETE',
        headers: authHeaders(),
        body: JSON.stringify({ password: deleteAccountPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setDeleteAccountError(data.error || 'Hesap silinemedi.');
        return;
      }
      setDeleteAccountModalOpen(false);
      setDeleteAccountPassword('');
      handleLogout();
    } catch {
      setDeleteAccountError('Sunucuya ulaşılamadı.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleLogout = () => {
    saveProSession(null);
    setSession(null);
    setSection('devices');
    setFolders([]);
    setRecentLinks([]);
    setUsers([]);
    setConnectionLogs([]);
    setIntegration(null);
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !newFolderName.trim()) return;
    const res = await fetch(`${api}/api/pro/folders`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ name: newFolderName.trim(), parentId: null }),
    });
    if (res.ok) {
      const created = (await res.json()) as { id: string };
      setNewFolderName('');
      await loadWorkspace(session);
      setSelectedFolderId(created.id);
      notify('Müşteri klasörü eklendi.');
    }
  };

  const handleCreateSubFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !subFolderParentId || !subFolderName.trim()) return;
    const res = await fetch(`${api}/api/pro/folders`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ name: subFolderName.trim(), parentId: subFolderParentId }),
    });
    if (res.ok) {
      const created = (await res.json()) as { id: string };
      setSubFolderName('');
      setSubFolderParentId(null);
      setExpandedFolderIds((prev) => ({ ...prev, [subFolderParentId]: true }));
      await loadWorkspace(session);
      setSelectedFolderId(created.id);
      notify('Alt klasör eklendi.');
    }
  };

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !selectedFolderId) return;
    const res = await fetch(`${api}/api/pro/devices`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        folderId: selectedFolderId,
        aysDeskId: devAysId,
        machineAlias: devAlias,
        unattendedPassword: devPass || undefined,
        notes: devNotes || undefined,
      }),
    });
    if (res.ok) {
      setDevAysId('');
      setDevAlias('');
      setDevPass('');
      setDevNotes('');
      setShowAddDevice(false);
      await loadWorkspace(session);
      notify('Cihaz kaydedildi.');
    }
  };

  const handleDeleteFolder = async (folder: ProFolderItem) => {
    if (!session) return;
    if (!window.confirm(`"${folder.name}" klasörünü ve içindeki ${folder.devices.length} cihazı silmek istediğinize emin misiniz?`)) {
      return;
    }
    const res = await fetch(`${api}/api/pro/folders/${folder.id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      if (selectedFolderId === folder.id) setSelectedFolderId(null);
      await loadWorkspace(session);
      notify('Klasör silindi.');
    }
  };

  const handleDeleteDevice = async (deviceId: string) => {
    if (!session) return;
    if (!window.confirm('Bu cihaz bağlantısını silmek istediğinize emin misiniz?')) return;
    const res = await fetch(`${api}/api/pro/devices/${deviceId}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      await loadWorkspace(session);
      notify('Cihaz silindi.');
    }
  };

  const handleSaveDeviceEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !editDeviceModal) return;
    const res = await fetch(`${api}/api/pro/devices/${editDeviceModal.id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({
        folderId: editDeviceModal.folderId,
        aysDeskId: editDeviceModal.aysDeskId,
        machineAlias: editDeviceModal.machineAlias,
        notes: editDeviceModal.notes,
        unattendedPassword: isAdmin ? editDeviceModal.unattendedPassword : undefined,
        updatePassword: isAdmin ? editDeviceModal.updatePassword : false,
      }),
    });
    if (res.ok) {
      setEditDeviceModal(null);
      await loadWorkspace(session, true);
      notify('Cihaz bilgileri güncellendi.');
    }
  };

  const handleDeviceConnectClick = async (folderName: string, d: ProDeviceItem) => {
    if (d.isService && !actorPerms.canConnectServices) {
      notify('Servis kurulu cihazlara bağlanma yetkiniz bulunmuyor.');
      return;
    }
    if (actorPerms.canViewSavedPasswords && (d.hasPassword || d.unattendedPassword) && d.unattendedPassword) {
      setConnectPromptDevice({ device: d, folderName });
      return;
    }
    if (actorPerms.canUseSavedPassword && (d.hasPassword || d.unattendedPassword) && session) {
      try {
        const res = await fetch(`${api}/api/pro/devices/${encodeURIComponent(d.id)}/saved-password`, {
          method: 'POST',
          headers: authHeaders(),
        });
        if (res.ok) {
          const data = (await res.json()) as { unattendedPassword?: string | null };
          if (data.unattendedPassword) {
            onConnect(d.aysDeskId, data.unattendedPassword, `${folderName} — ${d.machineAlias}`);
            return;
          }
        }
      } catch {
        // fallback to approval request
      }
    }
    onConnect(d.aysDeskId, undefined, `${folderName} — ${d.machineAlias}`);
  };

  const handleDeleteLink = async (code: string) => {
    if (!session) return;
    const res = await fetch(`${api}/api/pro/enroll-links/${encodeURIComponent(code)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      await loadWorkspace(session);
      notify('İndirme linki silindi.');
    }
  };

  const handleChangeUserPassword = async (userId: string) => {
    if (!session) return;
    if (resetPassValue.trim().length < 6) {
      setTeamError('Yeni şifre en az 6 karakter olmalıdır.');
      return;
    }
    setTeamError(null);
    const res = await fetch(`${api}/api/pro/users/${userId}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ password: resetPassValue.trim() }),
    });
    if (res.ok) {
      setResetPassUserId(null);
      setResetPassValue('');
      notify('Kullanıcı şifresi güncellendi.');
    } else {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      setTeamError(d.error || 'Şifre güncellenemedi.');
    }
  };

  const handleTestIntegration = async () => {
    if (!session) return;
    setTestingIntegration(true);
    setTestResult(null);
    try {
      const res = await fetch(`${api}/api/pro/org/integration/test`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          webhookUrl: editWebhookUrl,
          webhookSecret: editWebhookSecret,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        status?: number;
        latencyMs?: number;
      };
      setTestResult({
        ok: Boolean(data.ok),
        message: data.message || (res.ok ? 'Bağlantı başarılı.' : 'Bağlantı testi başarısız.'),
        status: data.status,
        latencyMs: data.latencyMs,
      });
    } catch {
      setTestResult({ ok: false, message: 'AysDesk sunucusuna ulaşılamadı.' });
    } finally {
      setTestingIntegration(false);
    }
  };

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !linkAlias.trim()) return;
    if (linkInstallType === 'service' && linkPass.trim().length < 4) {
      notify('Servis kurulum linki için en az 4 karakterli şifre zorunludur.');
      return;
    }
    const res = await fetch(`${api}/api/pro/enroll-links`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        folderId: linkFolderId || undefined,
        customerName: linkCustomerName.trim() || undefined,
        machineAlias: linkAlias.trim(),
        installType: actorPerms.canCreateServiceLinks ? linkInstallType : 'exe',
        presetPassword: linkPass.trim() || undefined,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { downloadUrl: string };
      setCreatedLinkUrl(data.downloadUrl);
      setLinkAlias('');
      setLinkPass('');
      await loadWorkspace(session);
      notify('Müşteri kurulum linki oluşturuldu.');
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      notify(err.error || 'Link oluşturulamadı.');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setTeamError(null);
    const res = await fetch(`${api}/api/pro/users`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        email: newUserEmail.trim(),
        fullName: newUserName.trim(),
        password: newUserPass,
        role: newUserRole,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setTeamError(data.error || 'Kullanıcı eklenemedi.');
      return;
    }
    setNewUserEmail('');
    setNewUserName('');
    setNewUserPass('');
    setCreateUserModalOpen(false);
    await loadTeam(session);
    notify('Destek personeli hesabı oluşturuldu.');
  };

  const handleToggleUserActive = async (u: ProUserInfo) => {
    if (!session) return;
    const res = await fetch(`${api}/api/pro/users/${u.id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    if (res.ok) {
      await loadTeam(session);
      notify(u.isActive ? 'Hesap pasife alındı (oturum kapatıldı).' : 'Hesap aktifleştirildi.');
    }
  };

  const handleDeleteUser = async (u: ProUserInfo) => {
    if (!session) return;
    const res = await fetch(`${api}/api/pro/users/${u.id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      await loadTeam(session);
      notify('Hesap silindi.');
    }
  };

  const handleSaveIntegration = async (rotateApiKey = false) => {
    if (!session) return;
    const res = await fetch(`${api}/api/pro/org/integration`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({
        webhookUrl: editWebhookUrl,
        webhookSecret: editWebhookSecret,
        rotateApiKey,
      }),
    });
    if (res.ok) {
      const updated = (await res.json()) as ProIntegrationInfo;
      setIntegration(updated);
      notify(rotateApiKey ? 'Yeni API anahtarı üretildi.' : 'Entegrasyon ayarları kaydedildi.');
    }
  };

  const filteredFolders = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    if (!q) return folders;
    return folders
      .map((f) => {
        const folderHit =
          f.name.toLocaleLowerCase('tr-TR').includes(q) ||
          (f.externalCode || '').toLocaleLowerCase('tr-TR').includes(q);
        const matchingDevs = f.devices.filter(
          (d) =>
            d.machineAlias.toLocaleLowerCase('tr-TR').includes(q) ||
            d.aysDeskId.includes(q.replace(/\s+/g, '')) ||
            (d.machineName || '').toLocaleLowerCase('tr-TR').includes(q),
        );
        if (folderHit) return f;
        if (matchingDevs.length > 0) return { ...f, devices: matchingDevs };
        return null;
      })
      .filter((x): x is ProFolderItem => x !== null);
  }, [folders, search]);

  const folderChildrenMap = useMemo(() => {
    const map = new Map<string | null, ProFolderItem[]>();
    const validIds = new Set(filteredFolders.map((f) => f.id));
    for (const f of filteredFolders) {
      const key = f.parentId && validIds.has(f.parentId) ? f.parentId : null;
      const list = map.get(key) || [];
      list.push(f);
      map.set(key, list);
    }
    return map;
  }, [filteredFolders]);

  const orderedFolderTree = useMemo(() => {
    const result: Array<{ folder: ProFolderItem; depth: number; childCount: number }> = [];
    const searching = Boolean(search.trim());
    const visit = (parentId: string | null, depth: number) => {
      const items = folderChildrenMap.get(parentId) || [];
      for (const item of items) {
        const children = folderChildrenMap.get(item.id) || [];
        result.push({ folder: item, depth, childCount: children.length });
        if (children.length > 0 && (searching || expandedFolderIds[item.id])) {
          visit(item.id, depth + 1);
        }
      }
    };
    visit(null, 0);
    return result;
  }, [folderChildrenMap, expandedFolderIds, search]);

  const activeFolder =
    filteredFolders.find((f) => f.id === selectedFolderId) || filteredFolders[0] || null;

  const activeFolderBreadcrumb = useMemo(() => {
    if (!activeFolder) return [];
    const byId = new Map(folders.map((f) => [f.id, f]));
    const chain: ProFolderItem[] = [];
    let cur: ProFolderItem | undefined = activeFolder;
    let guard = 0;
    while (cur && guard++ < 8) {
      chain.unshift(cur);
      cur = cur.parentId ? byId.get(cur.parentId) : undefined;
    }
    return chain;
  }, [activeFolder, folders]);

  const activeSubFolders = useMemo(
    () => (activeFolder ? folderChildrenMap.get(activeFolder.id) || [] : []),
    [activeFolder, folderChildrenMap],
  );

  const totalDevices = useMemo(
    () => folders.reduce((sum, f) => sum + f.devices.length, 0),
    [folders],
  );
  const totalOnline = useMemo(
    () => folders.reduce((sum, f) => sum + f.devices.filter((d) => d.online).length, 0),
    [folders],
  );

  // =========================================================================
  // GİRİŞ EKRANI (Düz kurumsal form, sağ üstte Yeni Organizasyon Oluştur)
  // =========================================================================
  if (!session) {
    return (
      <div className="ds-pro-login" style={{ width: '100%', maxWidth: '640px', margin: '0 auto', padding: 'var(--space-24) var(--container-pad)' }}>

        <form onSubmit={handleLogin} className="ds-card" style={{ maxWidth: '440px', margin: '0 auto', gap: 'var(--space-16)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src={isDesktopPro ? './icon-pro.png' : '/pro-icon.png?v=3'}
              alt="AysDesk Professional"
              width={32}
              height={32}
              style={{ objectFit: 'contain', flexShrink: 0 }}
            />
            <div>
              <h1 className="ds-h3">AysDesk Professional</h1>
              <p className="ds-muted">Destek ekibi hesap girişi</p>
            </div>
          </div>

          {loginError && (
            <p role="alert" className="ds-field-error">
              {loginError}
            </p>
          )}

          <div className="ds-field">
            <label htmlFor="pro-email" className="ds-label">E-posta</label>
            <input
              id="pro-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="kullanici@ornekorganizasyon.com"
              className="ds-input"
            />
          </div>

          <div className="ds-field">
            <label htmlFor="pro-pass" className="ds-label">Şifre</label>
            <div className="ds-pass-wrap">
              <input
                id="pro-pass"
                type={showLoginPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="ds-input"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="ds-pass-toggle"
                onClick={() => setShowLoginPass((v) => !v)}
                aria-label={showLoginPass ? 'Şifreyi gizle' : 'Şifreyi göster'}
                aria-pressed={showLoginPass}
              >
                {showLoginPass ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loginLoading}
            className="ds-btn ds-btn-primary"
            style={{ width: '100%' }}
          >
            {loginLoading ? 'Giriş yapılıyor...' : 'Oturum aç'}
          </button>

          {!isDesktopPro && (
            <div style={{ paddingTop: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <a
                href="/"
                onClick={(e) => {
                  if (onGoHome) {
                    e.preventDefault();
                    onGoHome();
                  }
                }}
                className="ds-link ds-link-compact"
              >
                <span>Siteye dön</span>
              </a>
              {hasTemplateExe === false ? (
                <span className="ds-badge">Sürüm hazırlanıyor</span>
              ) : (
                <a
                  href={`${api}/api/download/pro`}
                  download="AysDeskPro.exe"
                  className="ds-link ds-link-compact"
                >
                  <Download size={15} aria-hidden="true" />
                  <span>İndir</span>
                </a>
              )}
            </div>
          )}
        </form>

        {!isDesktopPro && (
          <div className="ds-pro-register">
            <span>Ekibiniz henüz kayıtlı değil mi?</span>
            <button
              type="button"
              onClick={() => {
                setRegError(null);
                setRegisterModalOpen(true);
              }}
              className="ds-btn ds-btn-secondary"
            >
              <UserPlus size={16} aria-hidden="true" />
              <span>Yeni Organizasyon Oluştur</span>
            </button>
          </div>
        )}

        {registerModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <form
              onSubmit={handleRegister}
              className="ds-card w-full max-w-lg max-h-[90vh] flex flex-col gap-3.5"
              style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
                <div>
                  <h2 className="ds-h3">Yeni Organizasyon Oluştur</h2>
                  <p className="ds-muted text-xs mt-0.5">
                    Her e-posta adresi yalnızca tek bir organizasyona üye olabilir.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Kapat"
                  onClick={() => setRegisterModalOpen(false)}
                  className="ds-icon-btn"
                  style={{ width: '34px', height: '34px', border: 0 }}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">
                {regError && (
                  <p role="alert" className="ds-field-error">
                    {regError}
                  </p>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="ds-field">
                    <label htmlFor="reg-org-name" className="ds-label">Organizasyon Adı</label>
                    <input
                      id="reg-org-name"
                      type="text"
                      required
                      value={regOrgName}
                      onChange={(e) => setRegOrgName(e.target.value)}
                      placeholder="Örn. ABC Bilişim Ltd."
                      className="ds-input"
                    />
                  </div>
                  <div className="ds-field">
                    <label htmlFor="reg-full-name" className="ds-label">Yetkili Adı Soyadı</label>
                    <input
                      id="reg-full-name"
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder="Ad Soyad"
                      className="ds-input"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="ds-field">
                    <label htmlFor="reg-phone" className="ds-label">Telefon Numarası</label>
                    <input
                      id="reg-phone"
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="ds-input"
                    />
                  </div>
                  <div className="ds-field">
                    <label htmlFor="reg-email" className="ds-label">E-posta</label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="yetkili@organizasyon.com"
                      className="ds-input"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="ds-field">
                    <label htmlFor="reg-pass" className="ds-label">Şifre (en az 6)</label>
                    <input
                      id="reg-pass"
                      type={showRegPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="ds-input"
                    />
                  </div>
                  <div className="ds-field">
                    <label htmlFor="reg-pass2" className="ds-label">Şifre Tekrarı</label>
                    <input
                      id="reg-pass2"
                      type={showRegPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regPasswordConfirm}
                      onChange={(e) => setRegPasswordConfirm(e.target.value)}
                      placeholder="••••••••"
                      className="ds-input"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  className="ds-pass-show"
                  onClick={() => setShowRegPass((v) => !v)}
                  aria-pressed={showRegPass}
                >
                  {showRegPass ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                  <span>{showRegPass ? 'Şifreleri gizle' : 'Şifreleri göster'}</span>
                </button>

                <div
                  className="rounded-[8px] border border-[var(--border)] p-3 text-xs space-y-1.5 max-h-36 overflow-y-auto"
                  style={{ backgroundColor: 'var(--bg-alt)', color: 'var(--text-muted)', lineHeight: 1.5 }}
                >
                  <div className="font-semibold" style={{ color: 'var(--text)' }}>
                    KVKK Aydınlatma Metni ve Uygulama Kullanım Yükümlülükleri
                  </div>
                  <p>
                    1. 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında ad-soyad, telefon, e-posta ve bağlantı oturum kayıtlarınız yalnızca uzak destek hizmetinin yürütülmesi ve güvenliğinin sağlanması amacıyla işlenir.
                  </p>
                  <p>
                    2. AysDesk Professional üzerinden gerçekleştirilecek tüm uzak masaüstü bağlantıları yalnızca ilgili cihaz sahibinin açık rızası veya kurumsal yetkilendirmesi dahilinde yapılabilir. İzinsiz erişim ve üçüncü kişilere şifre paylaşımı kesinlikle yasaktır.
                  </p>
                  <p>
                    3. Organizasyon yöneticisi, alt kullanıcıların erişim yetkilerinden, şifre güvenliğinden ve doğabilecek hukuki/idari yükümlülüklerden sorumludur.
                  </p>
                </div>

                <label className="flex items-start gap-2.5 text-xs cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={regAcceptedTerms}
                    onChange={(e) => setRegAcceptedTerms(e.target.checked)}
                    style={{ width: '16px', height: '16px', marginTop: '2px', accentColor: 'var(--accent)', flexShrink: 0 }}
                  />
                  <span>
                    KVKK Aydınlatma Metni ve Uygulama Kullanım Yükümlülüklerini okudum, anladım ve onaylıyorum.
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setRegisterModalOpen(false)}
                  className="ds-btn ds-btn-secondary"
                >
                  Vazgeç
                </button>
                <button type="submit" disabled={loginLoading} className="ds-btn ds-btn-primary">
                  {loginLoading ? 'Oluşturuluyor...' : 'Organizasyon Oluştur'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // DESTEK KONSOLU (240px Sabit Sol Sidebar + Mobil Çekmece, Düz Token Stilleri)
  // =========================================================================
  const navItems: Array<{
    key: ProSection;
    label: string;
    count?: number;
    icon: React.ReactNode;
    visible: boolean;
  }> = [
    { key: 'devices', label: 'Müşteriler & Cihazlar', count: folders.length, icon: <Monitor size={16} className="shrink-0" />, visible: true },
    { key: 'links', label: 'İndirme Linkleri', count: recentLinks.length, icon: <Link2 size={16} className="shrink-0" />, visible: actorPerms.canManageLinks },
    { key: 'logs', label: 'Bağlantı Geçmişi', count: connectionLogs.length, icon: <Clock size={16} className="shrink-0" />, visible: actorPerms.canViewLogs },
  ];

  const renderSidebarContent = (isMobileDrawer = false) => (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%', gap: '16px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: !isMobileDrawer && sidebarCollapsed ? 'center' : 'space-between',
            gap: '6px',
            paddingBottom: '12px',
            borderBottom: '1px solid var(--border)',
          }}
        >
          {(isMobileDrawer || !sidebarCollapsed) && (
            isDesktopPro ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <img
                  src="./icon-pro.png"
                  alt="AysDesk Professional"
                  width={24}
                  height={24}
                  style={{ objectFit: 'contain', borderRadius: '5px', flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>
                    AysDesk Professional
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text-muted)' }} className="truncate">
                    {session.organization.name}
                  </div>
                </div>
              </div>
            ) : (
              <a
                href="/"
                onClick={(e) => {
                  if (onGoHome) {
                    e.preventDefault();
                    onGoHome();
                  }
                }}
                aria-label="AysDesk Ana Sayfaya Dön"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, textDecoration: 'none', color: 'inherit' }}
              >
                <img
                  src="/pro-icon.png?v=3"
                  alt="AysDesk Professional"
                  width={24}
                  height={24}
                  style={{ objectFit: 'contain', borderRadius: '5px', flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)', letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>
                    AysDesk Professional
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text-muted)' }} className="truncate">
                    {session.organization.name}
                  </div>
                </div>
              </a>
            )
          )}
          {isMobileDrawer ? (
            <button
              type="button"
              aria-label="Menüyü kapat"
              onClick={() => setMobileSidebarOpen(false)}
              className="ds-icon-btn shrink-0"
              style={{ width: '40px', height: '40px' }}
            >
              <X size={18} className="shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((v) => !v)}
              aria-label={sidebarCollapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
              title={sidebarCollapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
              className="ds-icon-btn shrink-0"
              style={{ width: '30px', height: '30px', border: 0 }}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={16} className="shrink-0" /> : <PanelLeftClose size={16} className="shrink-0" />}
            </button>
          )}
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }} aria-label="Konsol menüsü">
          {navItems
            .filter((i) => i.visible)
            .map((item) => {
              const active = section === item.key;
              const collapsed = !isMobileDrawer && sidebarCollapsed;
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-label={item.label}
                  title={collapsed ? item.label : undefined}
                  onClick={() => {
                    setSection(item.key);
                    setMobileSidebarOpen(false);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'space-between',
                    minHeight: '40px',
                    padding: collapsed ? '0' : '0 8px',
                    gap: '6px',
                    borderRadius: 'var(--radius)',
                    border: 0,
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: active ? 600 : 500,
                    backgroundColor: active ? '#FEF2F2' : 'transparent',
                    color: active ? 'var(--accent)' : 'var(--text)',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                    {item.icon}
                    {!collapsed && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
                  </span>
                  {!collapsed && typeof item.count === 'number' && (
                    <span
                      className="ds-badge shrink-0"
                      style={{ fontVariantNumeric: 'tabular-nums', padding: '2px 6px' }}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}

          {(actorPerms.canManageTeam || actorPerms.canManagePermissions || actorPerms.canManageIntegration) && (
            <div style={{ marginTop: '4px' }}>
              <button
                type="button"
                aria-label="Yönetim"
                title={!isMobileDrawer && sidebarCollapsed ? 'Yönetim' : undefined}
                onClick={() => {
                  if (!isMobileDrawer && sidebarCollapsed) setSidebarCollapsed(false);
                  setAdminMenuOpen((v) => !v);
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: !isMobileDrawer && sidebarCollapsed ? 'center' : 'space-between',
                  minHeight: '40px',
                  padding: !isMobileDrawer && sidebarCollapsed ? '0' : '0 8px',
                  borderRadius: 'var(--radius)',
                  border: 0,
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: section === 'team' || section === 'integration' ? 600 : 500,
                  backgroundColor:
                    section === 'team' || section === 'integration' ? '#FEF2F2' : 'transparent',
                  color:
                    section === 'team' || section === 'integration' ? 'var(--accent)' : 'var(--text)',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                  <ShieldCheck size={16} className="shrink-0" />
                  {(isMobileDrawer || !sidebarCollapsed) && <span>Yönetim</span>}
                </span>
                {(isMobileDrawer || !sidebarCollapsed) &&
                  (adminMenuOpen ? <ChevronDown size={15} className="shrink-0" /> : <ChevronRight size={15} className="shrink-0" />)}
              </button>

              {adminMenuOpen && (isMobileDrawer || !sidebarCollapsed) && (
                <div
                  style={{
                    marginLeft: '12px',
                    paddingLeft: '8px',
                    borderLeft: '1px solid var(--border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    marginTop: '4px',
                  }}
                >
                  {actorPerms.canManageTeam && (
                  <button
                    type="button"
                    onClick={() => {
                      setSection('team');
                      setMobileSidebarOpen(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      minHeight: '36px',
                      padding: '0 8px',
                      borderRadius: 'var(--radius-sm)',
                      border: 0,
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: section === 'team' ? 600 : 500,
                      backgroundColor: section === 'team' ? '#FEF2F2' : 'transparent',
                      color: section === 'team' ? 'var(--accent)' : 'var(--text)',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Users size={15} />
                      <span>Ekip &amp; Hesaplar</span>
                    </span>
                    <span className="ds-muted">{users.length}</span>
                  </button>
                  )}
                  {actorPerms.canManagePermissions && (
                  <button
                    type="button"
                    onClick={() => {
                      setSection('permissions');
                      setMobileSidebarOpen(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      minHeight: '36px',
                      padding: '0 8px',
                      borderRadius: 'var(--radius-sm)',
                      border: 0,
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: section === 'permissions' ? 600 : 500,
                      backgroundColor: section === 'permissions' ? 'var(--accent-soft)' : 'transparent',
                      color: section === 'permissions' ? 'var(--accent)' : 'var(--text)',
                    }}
                  >
                    <ShieldCheck size={15} />
                    <span>Erişim Yetkileri</span>
                  </button>
                  )}
                  {actorPerms.canManageIntegration && (
                  <button
                    type="button"
                    onClick={() => {
                      setSection('integration');
                      setMobileSidebarOpen(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      minHeight: '36px',
                      padding: '0 8px',
                      borderRadius: 'var(--radius-sm)',
                      border: 0,
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: section === 'integration' ? 600 : 500,
                      backgroundColor: section === 'integration' ? '#FEF2F2' : 'transparent',
                      color: section === 'integration' ? 'var(--accent)' : 'var(--text)',
                    }}
                  >
                    <Webhook size={15} />
                    <span>API &amp; Webhook</span>
                  </button>
                  )}
                </div>
              )}
            </div>
          )}
        </nav>
      </div>

      <div
        style={{
          paddingTop: '12px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        {(isMobileDrawer || !sidebarCollapsed) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }} className="truncate">
              {session.user.fullName}
            </div>
            <div style={{ fontSize: '14px', color: 'var(--text-muted)' }} className="truncate">
              {session.user.email}
            </div>
            <div style={{ fontSize: '14px', color: 'var(--success)', fontWeight: 500 }}>
              {totalOnline} çevrimiçi / {totalDevices} cihaz
            </div>
          </div>
        )}

        {!isMobileDrawer && sidebarCollapsed ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button
              type="button"
              onClick={() => loadWorkspace(session)}
              disabled={loadingWs}
              aria-label="Yenile"
              title="Yenile"
              className="ds-btn ds-btn-secondary"
              style={{ width: '100%', height: '38px', minWidth: 0, padding: 0, flex: '0 0 auto' }}
            >
              <RefreshCw size={15} className={`shrink-0 ${loadingWs ? 'animate-spin' : ''}`} />
            </button>

            {!isDesktopPro && hasTemplateExe !== false && (
              <a
                href={`${api}/api/download/pro`}
                download="AysDeskPro.exe"
                aria-label="AysDesk Professional EXE İndir"
                title="AysDesk Professional EXE İndir"
                className="ds-btn ds-btn-secondary"
                style={{ width: '100%', height: '38px', minWidth: 0, padding: 0, flex: '0 0 auto' }}
              >
                <Download size={15} className="shrink-0" />
              </a>
            )}

            {isDesktopPro && onToggleEasyMode && (
              <button
                type="button"
                onClick={onToggleEasyMode}
                aria-label="Kolay Mod"
                title="Kolay Mod"
                className="ds-btn ds-btn-secondary"
                style={{ width: '100%', height: '38px', minWidth: 0, padding: 0, flex: '0 0 auto' }}
              >
                <Minimize2 size={15} className="shrink-0" />
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Çıkış"
              title="Çıkış"
              className="ds-btn ds-btn-secondary"
              style={{
                width: '100%',
                height: '38px',
                minWidth: 0,
                padding: 0,
                flex: '0 0 auto',
                borderColor: 'var(--danger)',
                color: 'var(--danger)',
              }}
            >
              <LogOut size={15} className="shrink-0" />
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: !isDesktopPro && hasTemplateExe !== false ? '1fr 1fr' : isDesktopPro && onToggleEasyMode ? '1fr 1fr' : '1fr',
              gap: '6px',
            }}
          >
            <button
              type="button"
              onClick={() => loadWorkspace(session)}
              disabled={loadingWs}
              aria-label="Yenile"
              className="ds-btn ds-btn-secondary"
              style={{ height: '38px', minWidth: 0, padding: '0 10px', fontSize: '14px' }}
            >
              <RefreshCw size={15} className={`shrink-0 ${loadingWs ? 'animate-spin' : ''}`} />
              <span>Yenile</span>
            </button>

            {!isDesktopPro && hasTemplateExe !== false && (
              <a
                href={`${api}/api/download/pro`}
                download="AysDeskPro.exe"
                className="ds-btn ds-btn-secondary"
                style={{ height: '38px', minWidth: 0, padding: '0 10px', fontSize: '14px' }}
                title="AysDesk Professional EXE İndir"
              >
                <Download size={15} className="shrink-0" />
                <span>EXE</span>
              </a>
            )}

            {isDesktopPro && onToggleEasyMode && (
              <button
                type="button"
                onClick={onToggleEasyMode}
                aria-label="Kolay Mod"
                className="ds-btn ds-btn-secondary"
                style={{ height: '38px', minWidth: 0, padding: '0 10px', fontSize: '14px' }}
                title="Sağ kenar kolay bağlantı moduna geç"
              >
                <Minimize2 size={15} className="shrink-0" />
                <span>Kolay Mod</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Çıkış"
              className="ds-btn ds-btn-secondary"
              style={{
                gridColumn: (!isDesktopPro && hasTemplateExe !== false) || (isDesktopPro && onToggleEasyMode) ? '1 / -1' : undefined,
                height: '38px',
                minWidth: 0,
                padding: '0 10px',
                fontSize: '14px',
                borderColor: 'var(--danger)',
                color: 'var(--danger)',
              }}
            >
              <LogOut size={15} className="shrink-0" />
              <span>Çıkış</span>
            </button>

            {!isDesktopPro && (
              <button
                type="button"
                onClick={() => {
                  setDeleteAccountError(null);
                  setDeleteAccountPassword('');
                  setDeleteAccountModalOpen(true);
                }}
                style={{
                  gridColumn: '1 / -1',
                  background: 'transparent',
                  border: 0,
                  padding: '4px 0',
                  fontSize: '12px',
                  color: 'var(--danger)',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
              >
                Hesabımı kalıcı olarak sil
              </button>
            )}
          </div>
        )}

        {!isDesktopPro && (isMobileDrawer || !sidebarCollapsed) && (
          <a
            href="/"
            onClick={(e) => {
              if (onGoHome) {
                e.preventDefault();
                onGoHome();
              }
            }}
            className="ds-link ds-link-compact"
            style={{ fontSize: '13px', marginTop: '2px' }}
          >
            <span>Siteye dön</span>
          </a>
        )}
      </div>
    </div>
  );

  if (isDesktopPro && easyMode && session) {
    const q = search.trim().toLowerCase();
    const easyFolders = folders.filter((f) => {
      if (!q) return true;
      if (f.name.toLowerCase().includes(q)) return true;
      return f.devices.some(
        (d) =>
          d.machineAlias.toLowerCase().includes(q) ||
          d.aysDeskId.includes(q.replace(/\s+/g, '')) ||
          (d.notes || '').toLowerCase().includes(q),
      );
    });

    return (
      <div
        className="flex flex-col flex-1 min-h-0 h-full w-full overflow-hidden"
        style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
      >
        {toast && (
          <div
            role="status"
            style={{
              position: 'fixed',
              bottom: '12px',
              right: '12px',
              zIndex: 50,
              backgroundColor: 'var(--bg-dark)',
              color: '#FFFFFF',
              borderRadius: 'var(--radius)',
              padding: '8px 12px',
              fontSize: '13px',
              fontWeight: 500,
            }}
          >
            {toast}
          </div>
        )}

        {/* Kolay Mod Üst Bar */}
        <div
          className="flex items-center justify-between gap-2 px-3 py-2.5 border-b border-[var(--border)] shrink-0"
          style={{ backgroundColor: 'var(--bg-alt)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="./icon-pro.png"
              alt="AysDesk Pro"
              width={20}
              height={20}
              style={{ objectFit: 'contain', borderRadius: '4px' }}
            />
            <div className="min-w-0">
              <div className="text-[13px] font-semibold truncate">{session.organization.name}</div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                Kolay Bağlantı
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {onTogglePin && (
              <button
                type="button"
                onClick={onTogglePin}
                title={pinned ? 'Sabitlemeyi kaldır' : 'Her zaman üstte sabitle'}
                aria-label={pinned ? 'Sabitlemeyi kaldır' : 'Sabitle'}
                className="ds-icon-btn"
                style={{
                  width: '30px',
                  height: '30px',
                  backgroundColor: pinned ? 'var(--accent)' : undefined,
                  color: pinned ? '#FFFFFF' : undefined,
                  borderColor: pinned ? 'var(--accent)' : undefined,
                }}
              >
                {pinned ? <Pin size={14} /> : <PinOff size={14} />}
              </button>
            )}
            <button
              type="button"
              onClick={() => loadWorkspace(session)}
              disabled={loadingWs}
              title="Yenile"
              aria-label="Yenile"
              className="ds-icon-btn"
              style={{ width: '30px', height: '30px' }}
            >
              <RefreshCw size={14} className={loadingWs ? 'animate-spin' : ''} />
            </button>
            {onToggleEasyMode && (
              <button
                type="button"
                onClick={onToggleEasyMode}
                title="Tam Yönetim Panelini Aç"
                aria-label="Tam Panel"
                className="ds-btn ds-btn-secondary"
                style={{ height: '30px', padding: '0 8px', fontSize: '12px' }}
              >
                <Maximize2 size={13} />
                <span>Tam Panel</span>
              </button>
            )}
          </div>
        </div>

        {/* Direkt Kod + Arama */}
        <div className="p-2.5 border-b border-[var(--border)] flex flex-col gap-2 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = directCode.replace(/\D/g, '');
              if (clean.length !== 9) {
                setToast('9 haneli geçerli bir AysDesk kodu girin.');
                return;
              }
              setDirectCode('');
              onConnect(clean, undefined, formatCode(clean));
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              value={directCode}
              onChange={(e) => setDirectCode(formatCode(e.target.value))}
              placeholder="Direkt 9 haneli kod"
              maxLength={11}
              className="ds-input font-mono flex-1 min-w-0"
              style={{ height: '34px', fontSize: '13px' }}
            />
            <button
              type="submit"
              className="ds-btn ds-btn-primary shrink-0"
              style={{ height: '34px', padding: '0 10px', fontSize: '13px' }}
            >
              Bağlan
            </button>
          </form>

          <div className="relative">
            <Search
              size={14}
              style={{
                color: 'var(--text-muted)',
                position: 'absolute',
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
              }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Müşteri veya cihaz ara..."
              className="ds-input"
              style={{ height: '34px', paddingLeft: '30px', fontSize: '13px' }}
            />
          </div>
        </div>

        {/* Klasör & Cihaz Listesi */}
        <div className="flex-1 min-h-0 overflow-y-auto p-2 flex flex-col gap-1.5">
          {easyFolders.length === 0 ? (
            <div className="text-center py-8 text-[13px]" style={{ color: 'var(--text-muted)' }}>
              Kayıtlı klasör veya cihaz bulunamadı.
            </div>
          ) : (
            easyFolders.map((folder) => {
              const isExpanded = q ? true : Boolean(expandedFolderIds[folder.id]);
              const visibleDevices = folder.devices.filter(
                (d) =>
                  !q ||
                  folder.name.toLowerCase().includes(q) ||
                  d.machineAlias.toLowerCase().includes(q) ||
                  d.aysDeskId.includes(q.replace(/\s+/g, '')),
              );
              return (
                <div
                  key={folder.id}
                  className="rounded-[8px] border border-[var(--border)] overflow-hidden shrink-0"
                  style={{ backgroundColor: 'var(--bg)' }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedFolderIds((prev) => ({
                        ...prev,
                        [folder.id]: !prev[folder.id],
                      }))
                    }
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-[var(--bg-alt)] transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <Folder size={14} style={{ color: 'var(--accent)' }} className="shrink-0" />
                      <span className="text-[13px] font-medium truncate">{folder.name}</span>
                    </div>
                    <span className="text-[11px] shrink-0" style={{ color: 'var(--text-muted)' }}>
                      {visibleDevices.filter((d) => d.online).length}/{visibleDevices.length}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-[var(--border)] divide-y divide-[var(--border)]">
                      {visibleDevices.length === 0 ? (
                        <div className="px-3 py-2 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                          Cihaz yok
                        </div>
                      ) : (
                        visibleDevices.map((dev) => (
                          <div
                            key={dev.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-2"
                          >
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{
                                  backgroundColor: dev.online ? 'var(--success)' : 'var(--border)',
                                }}
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="text-[13px] font-medium truncate">
                                    {dev.machineAlias}
                                  </span>
                                  {dev.isService && (
                                    <span
                                      className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                                      style={{
                                        backgroundColor: '#FFF7ED',
                                        color: '#C2410C',
                                        border: '1px solid #FDBA74',
                                      }}
                                    >
                                      Servis
                                    </span>
                                  )}
                                </div>
                                <div
                                  className="text-[11px] font-mono"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  {formatCode(dev.aysDeskId)}
                                </div>
                              </div>
                            </div>
                            {dev.notes && (
                              <span
                                className="text-[11px] truncate max-w-[120px] shrink-0 text-right"
                                style={{ color: 'var(--text-muted)' }}
                                title={dev.notes}
                              >
                                {dev.notes}
                              </span>
                            )}
                            <button
                              type="button"
                              disabled={Boolean(dev.isService && !actorPerms.canConnectServices)}
                              title={dev.isService && !actorPerms.canConnectServices ? 'Servis cihazlarına bağlanma yetkiniz yok' : undefined}
                              onClick={() => {
                                void handleDeviceConnectClick(folder.name, dev);
                              }}
                              className="ds-btn ds-btn-primary shrink-0"
                              style={{ height: '28px', padding: '0 10px', fontSize: '12px' }}
                            >
                              Bağlan
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Kolay modda da şifreli/onaylı bağlantı seçim modalı çalışsın */}
        {connectPromptDevice && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3"
            role="dialog"
            aria-modal="true"
          >
            <div
              className="w-full max-w-xs rounded-[10px] border border-[var(--border)] p-4 flex flex-col gap-3"
              style={{ backgroundColor: 'var(--bg)' }}
            >
              <div className="text-[14px] font-semibold">
                {connectPromptDevice.device.machineAlias}
              </div>
              <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                Bağlantı yöntemini seçin:
              </div>
              <button
                type="button"
                onClick={() => {
                  const { device, folderName } = connectPromptDevice;
                  setConnectPromptDevice(null);
                  onConnect(
                    device.aysDeskId,
                    device.unattendedPassword || undefined,
                    `${folderName} · ${device.machineAlias}`,
                  );
                }}
                className="ds-btn ds-btn-primary w-full"
                style={{ height: '36px', fontSize: '13px' }}
              >
                Kayıtlı Şifre ile Bağlan
              </button>
              <button
                type="button"
                onClick={() => {
                  const { device, folderName } = connectPromptDevice;
                  setConnectPromptDevice(null);
                  onConnect(device.aysDeskId, undefined, `${folderName} · ${device.machineAlias}`);
                }}
                className="ds-btn ds-btn-secondary w-full"
                style={{ height: '36px', fontSize: '13px' }}
              >
                Onay İsteyerek Bağlan
              </button>
              <button
                type="button"
                onClick={() => setConnectPromptDevice(null)}
                className="ds-btn ds-btn-secondary w-full"
                style={{ height: '32px', fontSize: '12px' }}
              >
                Vazgeç
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col md:flex-row items-stretch w-full max-w-full min-w-0 overflow-x-clip border-0 sm:border sm:border-[var(--border)] sm:rounded-[8px] ${isDesktopPro ? 'flex-1 min-h-0 h-full' : 'min-h-[640px]'}`}
      style={{
        backgroundColor: 'var(--bg)',
        color: 'var(--text)',
      }}
    >
      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '16px',
            right: '16px',
            zIndex: 50,
            backgroundColor: 'var(--bg-dark)',
            color: '#FFFFFF',
            borderRadius: 'var(--radius)',
            padding: '10px 16px',
            fontSize: '14px',
            fontWeight: 500,
          }}
        >
          {toast}
        </div>
      )}

      {/* Mobil Üst Çubuk & Çekmece */}
      <div
        className="flex md:hidden items-center justify-between px-4 h-14 border-b border-[var(--border)] bg-[var(--bg)] shrink-0"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <img
            src={isDesktopPro ? './icon-pro.png' : '/pro-icon.png?v=3'}
            alt="AysDesk Professional"
            width={24}
            height={24}
            style={{ objectFit: 'contain', borderRadius: '5px' }}
          />
          <span style={{ fontSize: '15px', fontWeight: 600 }} className="truncate">
            AysDesk Pro
          </span>
        </div>
        <button
          type="button"
          aria-label="Konsol menüsünü aç"
          onClick={() => setMobileSidebarOpen(true)}
          className="ds-icon-btn"
        >
          <Menu size={18} />
        </button>
      </div>

      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Konsol menüsü"
        >
          <div
            className="w-72 max-w-[85vw] h-full p-4 border-r border-[var(--border)] overflow-y-auto"
            style={{ backgroundColor: 'var(--bg)' }}
          >
            {renderSidebarContent(true)}
          </div>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setMobileSidebarOpen(false)}
          />
        </div>
      )}

      {/* Sabit Masaüstü Sol Sidebar (240px) */}
      <aside
        className="hidden md:flex shrink-0 flex-col border-r border-[var(--border)] px-3 py-4 transition-all"
        style={{
          width: sidebarCollapsed ? '64px' : '240px',
          backgroundColor: 'var(--bg)',
        }}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Sağ Ana İçerik Alanı */}
      <div className="flex-1 min-w-0 max-w-full min-h-0 overflow-y-auto flex flex-col p-3 sm:p-6 gap-4" style={{ backgroundColor: 'var(--bg)' }}>

      {/* 1. MÜŞTERİLER & CİHAZLAR */}
      {section === 'devices' && (
        <div className="flex-1 min-h-0 min-w-0 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border)] min-w-0">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search size={16} style={{ color: 'var(--text-muted)', position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Müşteri, makine veya kod ara"
                className="ds-input"
                style={{ height: '40px', paddingLeft: '36px', fontSize: '14px' }}
              />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const clean = directCode.replace(/\D/g, '');
                if (clean.length !== 9) {
                  setToast('9 haneli geçerli bir AysDesk kodu girin.');
                  return;
                }
                setDirectCode('');
                onConnect(clean, undefined, formatCode(clean));
              }}
              className="flex items-center gap-2 w-full sm:w-auto"
            >
              <input
                type="text"
                value={directCode}
                onChange={(e) => setDirectCode(formatCode(e.target.value))}
                placeholder="Direkt 9 haneli kod"
                maxLength={11}
                className="ds-input font-mono flex-1 sm:w-44"
                style={{ height: '40px', fontSize: '14px' }}
              />
              <button type="submit" className="ds-btn ds-btn-primary shrink-0" style={{ height: '40px', padding: '0 14px', fontSize: '14px' }}>
                <Monitor size={15} className="shrink-0" />
                <span>Bağlan</span>
              </button>
            </form>

            <form onSubmit={handleCreateFolder} className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Yeni müşteri klasörü"
                className="ds-input flex-1 sm:w-48"
                style={{ height: '40px', fontSize: '14px' }}
              />
              <button type="submit" className="ds-btn ds-btn-secondary shrink-0" style={{ height: '40px', padding: '0 14px', fontSize: '14px' }}>
                <FolderPlus size={15} className="shrink-0" />
                <span>Ekle</span>
              </button>
            </form>
          </div>

          <div className="flex flex-col md:flex-row flex-1 min-h-[360px] min-w-0 gap-3 md:gap-0">
            {/* Sol: Müşteri & Alt Klasör Ağacı */}
            <aside
              className="min-w-0 w-full md:w-[var(--folder-w)] md:shrink-0 md:pr-3 space-y-1 overflow-y-auto"
              style={{ '--folder-w': `${folderPanelWidth}px` } as React.CSSProperties}
            >
              {orderedFolderTree.length === 0 ? (
                <div className="ds-muted p-2">Henüz müşteri klasörü yok.</div>
              ) : (
                orderedFolderTree.map(({ folder: f, depth, childCount }) => {
                  const active = activeFolder?.id === f.id;
                  const onCount = f.devices.filter((d) => d.online).length;
                  const isExpanded = Boolean(expandedFolderIds[f.id]);
                  return (
                    <div
                      key={f.id}
                      style={{ marginLeft: depth > 0 ? `${Math.min(depth, 4) * 14}px` : undefined }}
                      className={depth > 0 ? 'pl-2 border-l border-[var(--border)] space-y-1' : 'space-y-1'}
                    >
                      <div
                        style={{
                          minHeight: '40px',
                          backgroundColor: active ? '#FEF2F2' : 'transparent',
                          color: active ? 'var(--accent)' : 'var(--text)',
                          borderRadius: 'var(--radius)',
                          padding: '0 8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '4px',
                          fontSize: '14px',
                          fontWeight: active ? 600 : 500,
                        }}
                      >
                        {childCount > 0 ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedFolderIds((prev) => ({ ...prev, [f.id]: !prev[f.id] }));
                            }}
                            aria-label={isExpanded ? 'Alt klasörleri gizle' : 'Alt klasörleri göster'}
                            className="p-1 shrink-0"
                          >
                            {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                          </button>
                        ) : depth > 0 ? (
                          <CornerDownRight size={14} className="shrink-0" style={{ color: 'var(--text-muted)' }} />
                        ) : (
                          <span className="w-3.5 shrink-0" />
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFolderId(f.id);
                            if (childCount > 0) {
                              setExpandedFolderIds((prev) => ({ ...prev, [f.id]: true }));
                            }
                          }}
                          className="flex items-center gap-1.5 min-w-0 flex-1 text-left py-1"
                        >
                          <Folder size={15} className="shrink-0" />
                          <span className="truncate">{f.name}</span>
                        </button>
                        <span className="ds-muted shrink-0" style={{ fontSize: '14px' }}>
                          {onCount > 0 ? `${onCount}/` : ''}
                          {f.devices.length}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedFolderIds((prev) => ({ ...prev, [f.id]: true }));
                            setSubFolderParentId(subFolderParentId === f.id ? null : f.id);
                            setSubFolderName('');
                          }}
                          aria-label="Alt klasör ekle"
                          className="p-1 shrink-0"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <Plus size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteFolder(f);
                          }}
                          aria-label="Klasörü sil"
                          className="p-1 shrink-0"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      {subFolderParentId === f.id && (
                        <form onSubmit={handleCreateSubFolder} className="flex items-center gap-1 pl-4 pr-1">
                          <input
                            autoFocus
                            type="text"
                            value={subFolderName}
                            onChange={(e) => setSubFolderName(e.target.value)}
                            placeholder="Alt klasör adı"
                            className="ds-input"
                            style={{ height: '34px', fontSize: '14px' }}
                          />
                          <button type="submit" className="ds-btn ds-btn-primary" style={{ height: '34px', padding: '0 10px', fontSize: '14px' }}>
                            Ekle
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })
              )}
            </aside>

            {/* Sürüklenebilir Klasör Genişliği Ayırıcısı */}
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Klasör paneli genişliğini ayarla"
              onPointerDown={(e) => {
                e.preventDefault();
                const startX = e.clientX;
                const startW = folderPanelWidth;
                const onMove = (ev: PointerEvent) => {
                  const nextW = Math.min(480, Math.max(180, startW + (ev.clientX - startX)));
                  setFolderPanelWidth(nextW);
                };
                const onUp = (ev: PointerEvent) => {
                  const finalW = Math.min(480, Math.max(180, startW + (ev.clientX - startX)));
                  setFolderPanelWidth(finalW);
                  try {
                    localStorage.setItem('aysdesk_pro_folder_width', String(finalW));
                  } catch {
                    // ignore
                  }
                  window.removeEventListener('pointermove', onMove);
                  window.removeEventListener('pointerup', onUp);
                };
                window.addEventListener('pointermove', onMove);
                window.addEventListener('pointerup', onUp);
              }}
              className="hidden md:flex w-3 shrink-0 cursor-col-resize items-center justify-center group select-none"
              title="Klasör panelini genişletmek veya daraltmak için sürükleyin"
            >
              <div className="w-[1px] h-full bg-[var(--border)] group-hover:w-[3px] group-hover:bg-[var(--accent)] transition-all" />
            </div>

            {/* Sağ: Seçili Müşterinin Alt Klasörleri & Makineleri */}
            <div className="space-y-3 min-w-0 flex-1 md:pl-3">
              {activeFolder ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
                    <div>
                      {activeFolderBreadcrumb.length > 1 && (
                        <div className="flex flex-wrap items-center gap-1 ds-muted mb-0.5">
                          {activeFolderBreadcrumb.map((bc, idx) => (
                            <React.Fragment key={bc.id}>
                              {idx > 0 && <ChevronRight size={14} />}
                              <button
                                type="button"
                                onClick={() => setSelectedFolderId(bc.id)}
                                className="hover:underline"
                                style={{ color: 'var(--text-muted)', background: 'transparent', border: 0, padding: 0, cursor: 'pointer' }}
                              >
                                {bc.name}
                              </button>
                            </React.Fragment>
                          ))}
                        </div>
                      )}
                      <h3 className="ds-h3">{activeFolder.name}</h3>
                      {activeFolder.externalCode && (
                        <div className="ds-muted">Cari kodu: {activeFolder.externalCode}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedFolderIds((prev) => ({ ...prev, [activeFolder.id]: true }));
                          setSubFolderParentId(activeFolder.id);
                          setSubFolderName('');
                        }}
                        className="ds-btn ds-btn-secondary"
                        style={{ height: '38px', padding: '0 12px', fontSize: '14px' }}
                      >
                        <FolderPlus size={15} />
                        <span>Alt klasör</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddDevice((v) => !v)}
                        className={`ds-btn ${showAddDevice ? 'ds-btn-secondary' : 'ds-btn-primary'}`}
                        style={{ height: '38px', padding: '0 14px', fontSize: '14px' }}
                      >
                        <Plus size={15} className="shrink-0" />
                        <span>Cihaz ekle</span>
                      </button>
                    </div>
                  </div>

                  {activeSubFolders.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {activeSubFolders.map((sf) => (
                        <button
                          key={sf.id}
                          type="button"
                          onClick={() => {
                            setExpandedFolderIds((prev) => ({ ...prev, [activeFolder.id]: true, [sf.id]: true }));
                            setSelectedFolderId(sf.id);
                          }}
                          className="ds-btn ds-btn-secondary"
                          style={{ height: '38px', padding: '0 12px', fontSize: '14px' }}
                        >
                          <Folder size={15} style={{ color: 'var(--accent)' }} />
                          <span>{sf.name}</span>
                          <span className="ds-muted">({sf.devices.length})</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {showAddDevice && (
                    <form
                      onSubmit={handleAddDevice}
                      className="p-4 border border-[var(--border)] rounded-[8px] bg-[var(--bg-alt)] grid sm:grid-cols-2 gap-3"
                    >
                      <input
                        required
                        value={devAlias}
                        onChange={(e) => setDevAlias(e.target.value)}
                        placeholder="Makine adı (Örn: Muhasebe PC)"
                        className="ds-input"
                        style={{ height: '40px', fontSize: '14px' }}
                      />
                      <input
                        required
                        value={devAysId}
                        onChange={(e) => setDevAysId(e.target.value)}
                        placeholder="9 haneli AysDesk kodu"
                        className="ds-input font-mono"
                        style={{ height: '40px', fontSize: '14px' }}
                      />
                      <input
                        value={devPass}
                        onChange={(e) => setDevPass(e.target.value)}
                        placeholder="Erişim şifresi (isteğe bağlı)"
                        className="ds-input"
                        style={{ height: '40px', fontSize: '14px' }}
                      />
                      <input
                        value={devNotes}
                        onChange={(e) => setDevNotes(e.target.value.slice(0, 20))}
                        maxLength={20}
                        placeholder="Açıklama (en fazla 20 karakter)"
                        className="ds-input"
                        style={{ height: '40px', fontSize: '14px' }}
                      />
                      <div className="sm:col-span-2 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowAddDevice(false)}
                          className="ds-btn ds-btn-secondary"
                          style={{ height: '38px', fontSize: '14px' }}
                        >
                          Vazgeç
                        </button>
                        <button
                          type="submit"
                          className="ds-btn ds-btn-primary"
                          style={{ height: '38px', fontSize: '14px' }}
                        >
                          Kaydet
                        </button>
                      </div>
                    </form>
                  )}

                  {activeFolder.devices.length === 0 ? (
                    <div className="p-6 text-center ds-muted border border-[var(--border)] rounded-[8px]">
                      Bu klasörde henüz kayıtlı cihaz yok.
                    </div>
                  ) : (
                    <div className="ds-table-scroll">
                      <table className="ds-table" style={{ fontSize: '14px' }}>
                        <thead>
                          <tr>
                            <th>Durum</th>
                            <th>Cihaz</th>
                            <th>Adres</th>
                            <th>Açıklama</th>
                            <th style={{ textAlign: 'right' }}>İşlem</th>
                          </tr>
                        </thead>
                        <tbody>
                          {activeFolder.devices.map((d) => {
                            const isRevealed = Boolean(revealedDeviceIds[d.id]);
                            const hasPass = Boolean(d.hasPassword || d.unattendedPassword);
                            return (
                              <tr key={d.id} style={{ height: '40px' }}>
                                <td style={{ verticalAlign: 'middle' }}>
                                  <span
                                    className="ds-badge"
                                    style={
                                      d.online
                                        ? {
                                            backgroundColor: 'rgba(21, 128, 61, 0.12)',
                                            color: 'var(--success)',
                                            border: '1px solid rgba(21, 128, 61, 0.28)',
                                          }
                                        : {
                                            backgroundColor: 'var(--bg-alt)',
                                            color: 'var(--text-muted)',
                                          }
                                    }
                                  >
                                    {d.online && <span className="ds-status-dot" aria-hidden="true" />}
                                    <span>{d.online ? 'Çevrimiçi' : 'Çevrimdışı'}</span>
                                  </span>
                                </td>
                                <td style={{ verticalAlign: 'middle' }}>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span style={{ fontWeight: 600 }}>{d.machineAlias}</span>
                                    {d.isService && (
                                      <span
                                        className="rounded px-1.5 py-0.5 text-[11px] font-semibold"
                                        style={{
                                          backgroundColor: '#FFF7ED',
                                          color: '#C2410C',
                                          border: '1px solid #FDBA74',
                                        }}
                                      >
                                        Servis
                                      </span>
                                    )}
                                    {hasPass && (
                                      <span className="ds-badge">
                                        <KeyRound size={12} aria-hidden="true" />
                                        <span>
                                          {actorPerms.canViewSavedPasswords && isRevealed && d.unattendedPassword
                                            ? d.unattendedPassword
                                            : 'Şifreli'}
                                        </span>
                                        {actorPerms.canViewSavedPasswords && d.unattendedPassword && (
                                          <button
                                            type="button"
                                            aria-label={isRevealed ? 'Şifreyi gizle' : 'Şifreyi göster'}
                                            onClick={() =>
                                              setRevealedDeviceIds((prev) => ({
                                                ...prev,
                                                [d.id]: !prev[d.id],
                                              }))
                                            }
                                            style={{ background: 'transparent', border: 0, padding: 0, cursor: 'pointer', display: 'inline-flex' }}
                                          >
                                            {isRevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                                          </button>
                                        )}
                                      </span>
                                    )}
                                  </div>
                                  {(d.machineName || d.windowsUser) && (
                                    <div className="ds-muted" style={{ fontSize: '14px' }}>
                                      {d.machineName} {d.windowsUser ? `(${d.windowsUser})` : ''}
                                    </div>
                                  )}
                                </td>
                                <td style={{ verticalAlign: 'middle', fontFamily: 'var(--font-mono)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                                  {formatCode(d.aysDeskId)}
                                </td>
                                <td style={{ verticalAlign: 'middle', maxWidth: '160px' }}>
                                  {d.notes ? (
                                    <span className="ds-muted truncate block" style={{ fontSize: '13px' }} title={d.notes}>
                                      {d.notes}
                                    </span>
                                  ) : (
                                    <span className="ds-muted" style={{ fontSize: '12px', opacity: 0.5 }}>—</span>
                                  )}
                                </td>
                                <td style={{ verticalAlign: 'middle', textAlign: 'right' }}>
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={Boolean(d.isService && !actorPerms.canConnectServices)}
                                      title={d.isService && !actorPerms.canConnectServices ? 'Servis cihazlarına bağlanma yetkiniz yok' : undefined}
                                      onClick={() => handleDeviceConnectClick(activeFolder.name, d)}
                                      className="ds-btn ds-btn-primary"
                                      style={{ height: '34px', padding: '0 12px', fontSize: '14px' }}
                                    >
                                      Bağlan
                                    </button>
                                    {actorPerms.canManageDevices && (
                                      <>
                                        <button
                                          type="button"
                                          aria-label="Cihazı düzenle"
                                          onClick={() =>
                                            setEditDeviceModal({
                                              id: d.id,
                                              folderId: d.folderId,
                                              aysDeskId: d.aysDeskId,
                                              machineAlias: d.machineAlias,
                                              unattendedPassword: d.unattendedPassword || '',
                                              updatePassword: false,
                                              notes: d.notes || '',
                                            })
                                          }
                                          className="ds-icon-btn"
                                          style={{ width: '34px', height: '34px' }}
                                        >
                                          <Pencil size={14} />
                                        </button>
                                        <button
                                          type="button"
                                          aria-label="Cihazı sil"
                                          onClick={() => handleDeleteDevice(d.id)}
                                          className="ds-icon-btn"
                                          style={{ width: '34px', height: '34px', color: 'var(--danger)' }}
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-6 text-center ds-muted">
                  Görüntülemek için soldan bir müşteri klasörü seçin.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. İNDİRME LİNKLERİ */}
      {section === 'links' && actorPerms.canManageLinks && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
            <div>
              <h3 className="ds-h3">İndirme linkleri ({recentLinks.length})</h3>
              <p className="ds-muted" style={{ fontSize: '13px', marginTop: '2px' }}>
                Müşterileriniz için tek kullanımlık veya süreli özel kurulum linkleri oluşturun.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCreatedLinkUrl(null);
                setLinkInstallType('exe');
                setCreateLinkModalOpen(true);
              }}
              className="ds-btn ds-btn-primary"
              style={{ height: '38px', fontSize: '14px' }}
            >
              <Plus size={15} />
              <span>Yeni Link Oluştur</span>
            </button>
          </div>

          <div className="ds-table-scroll">
            <table className="ds-table" style={{ fontSize: '14px' }}>
              <thead>
                <tr>
                  <th>Kod</th>
                  <th>Tür</th>
                  <th>Müşteri</th>
                  <th>Makine</th>
                  <th>Durum</th>
                  <th style={{ textAlign: 'right' }}>Link</th>
                </tr>
              </thead>
              <tbody>
                {recentLinks.map((l) => (
                  <tr key={l.code} style={{ height: '40px' }}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, verticalAlign: 'middle' }}>{l.code}</td>
                    <td style={{ verticalAlign: 'middle' }}>
                      <span className="ds-badge">{l.installType === 'service' ? 'Servis' : 'EXE'}</span>
                    </td>
                    <td style={{ verticalAlign: 'middle' }}>{l.customerName}</td>
                    <td style={{ verticalAlign: 'middle' }}>{l.machineAlias}</td>
                    <td style={{ verticalAlign: 'middle' }}>
                      {l.usedAt ? (
                        <span className="ds-badge">
                          <span className="ds-status-dot" aria-hidden="true" />
                          <span>Kayıtlı ({formatCode(l.enrolledAysDeskId || '')})</span>
                        </span>
                      ) : (
                        <span className="ds-badge">Bekliyor</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right', verticalAlign: 'middle' }}>
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyText(l.code, l.downloadUrl)}
                          className="ds-btn ds-btn-secondary"
                          style={{ height: '32px', padding: '0 10px', fontSize: '14px' }}
                        >
                          <Copy size={14} />
                          <span>Kopyala</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Linki sil"
                          onClick={() => handleDeleteLink(l.code)}
                          className="ds-icon-btn"
                          style={{ width: '32px', height: '32px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2B. BAĞLANTI GEÇMİŞİ */}
      {section === 'logs' && actorPerms.canViewLogs && (() => {
        const q = logSearch.trim().toLocaleLowerCase('tr-TR');
        const filteredLogs = connectionLogs.filter((l) => {
          if (logUserFilter && l.proUserId !== logUserFilter) return false;
          if (logMethodFilter && l.authMethod !== logMethodFilter) return false;
          if (!q) return true;
          const haystack = [
            l.proUserName || '',
            l.proUserEmail || '',
            l.deviceAlias || '',
            l.customerFolderName || '',
            l.targetName || '',
            l.targetAysId,
            l.callerAysId,
          ]
            .join(' ')
            .toLocaleLowerCase('tr-TR');
          return haystack.includes(q);
        });
        return (
          <div className="space-y-5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="ds-h3">Bağlantı geçmişi ({filteredLogs.length})</h3>
                <p className="ds-muted">
                  Hangi Pro kullanıcısının hangi cihaza ne zaman, ne kadar süreyle ve hangi yöntemle bağlandığını görüntülersiniz.
                </p>
              </div>
              <button
                type="button"
                onClick={() => session && loadLogs(session)}
                className="ds-btn ds-btn-secondary"
                style={{ height: '38px', padding: '0 12px', fontSize: '14px' }}
              >
                <RefreshCw size={15} className="shrink-0" />
                <span>Yenile</span>
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Cihaz, müşteri, Pro kullanıcı veya 9 haneli kod ara"
                className="ds-input"
                style={{ height: '40px', fontSize: '14px' }}
              />
              <select
                value={logUserFilter}
                onChange={(e) => setLogUserFilter(e.target.value)}
                className="ds-select"
                style={{ height: '40px', fontSize: '14px' }}
              >
                <option value="">Tüm Pro kullanıcıları</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.fullName} ({u.email})
                  </option>
                ))}
              </select>
              <select
                value={logMethodFilter}
                onChange={(e) => setLogMethodFilter(e.target.value as '' | 'password' | 'approval')}
                className="ds-select"
                style={{ height: '40px', fontSize: '14px' }}
              >
                <option value="">Tüm bağlantı yöntemleri</option>
                <option value="password">Şifre ile</option>
                <option value="approval">İzin (Onay) ile</option>
              </select>
            </div>

            {filteredLogs.length === 0 ? (
              <div className="ds-muted p-6 text-center border border-dashed border-[var(--border)] rounded-[8px]">
                Kayıtlı bağlantı geçmişi bulunmuyor.
              </div>
            ) : (
              <div className="ds-table-scroll">
                <table className="ds-table" style={{ fontSize: '14px' }}>
                  <thead>
                    <tr style={{ height: '40px' }}>
                      <th>Pro Kullanıcısı</th>
                      <th>Hedef Cihaz / Müşteri</th>
                      <th>Yöntem</th>
                      <th>Tarih / Saat</th>
                      <th style={{ textAlign: 'right' }}>Süre</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.map((l) => (
                      <tr key={l.id} style={{ height: '40px' }}>
                        <td style={{ verticalAlign: 'middle' }}>
                          <div style={{ fontWeight: 600 }}>{l.proUserName || l.callerName}</div>
                          {l.proUserEmail && <div className="ds-muted">{l.proUserEmail}</div>}
                        </td>
                        <td style={{ verticalAlign: 'middle' }}>
                          <div style={{ fontWeight: 500 }}>
                            {l.customerFolderName ? `${l.customerFolderName} · ` : ''}
                            {l.deviceAlias || l.targetName || formatCode(l.targetAysId)}
                          </div>
                          <div className="ds-muted" style={{ fontFamily: 'var(--font-mono)' }}>
                            {formatCode(l.targetAysId)}
                          </div>
                        </td>
                        <td style={{ verticalAlign: 'middle' }}>
                          <span className="ds-badge">
                            {l.authMethod === 'password' ? 'Şifre ile' : 'İzin ile'}
                          </span>
                        </td>
                        <td style={{ verticalAlign: 'middle', whiteSpace: 'nowrap' }} className="ds-muted">
                          {new Date(l.startedAt).toLocaleString('tr-TR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td
                          style={{
                            verticalAlign: 'middle',
                            textAlign: 'right',
                            fontFamily: 'var(--font-mono)',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {formatDurationTr(l.durationSeconds)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })()}

      {/* 3. EKİP & HESAPLAR */}
      {section === 'team' && actorPerms.canManageTeam && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="ds-h3">Kullanıcı hesapları ({users.length})</h3>
              <p className="ds-muted" style={{ fontSize: '13px', marginTop: '2px' }}>
                Destek personellerini ve klasör/cihaz erişim yetkilerini yönetin.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setTeamError(null);
                setCreateUserModalOpen(true);
              }}
              className="ds-btn ds-btn-primary"
              style={{ height: '38px', fontSize: '14px' }}
            >
              <UserPlus size={15} />
              <span>Yeni Kullanıcı Ekle</span>
            </button>
          </div>

          <div className="ds-table-scroll">
            <table className="ds-table" style={{ fontSize: '14px' }}>
              <thead>
                <tr>
                  <th>Kullanıcı</th>
                  <th>Rol</th>
                  <th style={{ textAlign: 'right' }}>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ height: '40px' }}>
                    <td style={{ verticalAlign: 'middle' }}>
                      <div style={{ fontWeight: 600 }}>{u.fullName}</div>
                      <div className="ds-muted">{u.email}</div>
                    </td>
                    <td style={{ verticalAlign: 'middle' }}>
                      <div className="flex items-center gap-1.5">
                        <span className="ds-badge">
                          {u.role === 'owner'
                            ? 'Kurucu'
                            : u.role === 'superadmin'
                              ? 'Süper Admin'
                              : u.role === 'admin'
                                ? 'Yönetici'
                                : 'Kullanıcı'}
                        </span>
                        {!u.isActive && <span className="ds-badge">Pasif</span>}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', verticalAlign: 'middle' }}>
                      <div className="inline-flex flex-wrap items-center gap-1.5 justify-end">
                        {(!['owner', 'superadmin'].includes(u.role) || isSuperAdmin) && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditUserModal({
                                user: u,
                                fullName: u.fullName,
                                role: u.role === 'superadmin' ? 'superadmin' : u.role === 'admin' ? 'admin' : 'agent',
                                isActive: u.isActive,
                                newPassword: '',
                              })
                            }
                            className="ds-btn ds-btn-secondary"
                            style={{ height: '34px', padding: '0 10px', fontSize: '14px' }}
                          >
                            <Pencil size={14} />
                            <span>Düzenle</span>
                          </button>
                        )}
                        {actorPerms.canManagePermissions &&
                          (!['owner', 'superadmin'].includes(u.role)) &&
                          (isSuperAdmin || u.role === 'agent') && (
                          <button
                            type="button"
                            onClick={() => {
                              setPermUserId(u.id);
                              setPermFolderIds(u.allowedFolderIds || []);
                              setPermDeviceIds(u.allowedDeviceIds || []);
                              setAclExpandedFolders({});
                              setSection('permissions');
                            }}
                            className="ds-btn ds-btn-secondary"
                            style={{ height: '34px', padding: '0 10px', fontSize: '14px' }}
                          >
                            Yetkiler ({(u.allowedFolderIds?.length || 0) + (u.allowedDeviceIds?.length || 0)})
                          </button>
                        )}
                        {u.role !== 'owner' && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u)}
                            className="ds-btn ds-btn-secondary"
                            style={{ height: '34px', padding: '0 10px', fontSize: '14px', borderColor: 'var(--danger)', color: 'var(--danger)' }}
                          >
                            Sil
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3B. ERİŞİM YETKİLERİ SAYFASI */}
      {section === 'permissions' && actorPerms.canManagePermissions && (() => {
        const manageableUsers = users.filter((u) =>
          isSuperAdmin ? u.role === 'admin' || u.role === 'agent' : u.role === 'agent',
        );
        const selectedTarget = manageableUsers.find((u) => u.id === permUserId);
        return (
          <div className="space-y-4 min-w-0 flex-1 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
              <div>
                <h3 className="ds-h3">Erişim Yetkileri</h3>
                <p className="ds-muted" style={{ fontSize: '13px', marginTop: '2px' }}>
                  {isSuperAdmin
                    ? 'Yönetici ve destek personellerinin tüm modül yetkilerini ve klasör/cihaz erişimlerini düzenleyin.'
                    : 'Destek personellerinin yetkilerini ve klasör/cihaz erişimlerini düzenleyin.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={permUserId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setPermUserId(nextId);
                    const found = manageableUsers.find((u) => u.id === nextId);
                    setPermFolderIds(found?.allowedFolderIds || []);
                    setPermDeviceIds(found?.allowedDeviceIds || []);
                    if (found) {
                      const base = found.role === 'admin' ? DEFAULT_ALL_PERMS : DEFAULT_AGENT_PERMS;
                      setPermFlags({
                        ...base,
                        ...(found.permissions || {}),
                        canUseSavedPassword:
                          found.permissions?.canUseSavedPassword ??
                          (found.role === 'admin' ? true : Boolean(found.canUseSavedPassword)),
                      });
                    }
                    setAclExpandedFolders({});
                  }}
                  className="ds-select"
                  style={{ width: '260px', height: '38px', fontSize: '14px' }}
                >
                  {manageableUsers.length === 0 ? (
                    <option value="">Düzenlenebilir kullanıcı yok</option>
                  ) : (
                    manageableUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} ({u.role === 'admin' ? 'Yönetici' : 'Kullanıcı'})
                      </option>
                    ))
                  )}
                </select>
                <button
                  type="button"
                  disabled={!selectedTarget || savingAcl}
                  onClick={() => void handleSavePermissionsPage()}
                  className="ds-btn ds-btn-primary"
                  style={{ height: '38px', fontSize: '14px' }}
                >
                  {savingAcl ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </div>

            {!selectedTarget ? (
              <div className="ds-muted p-8 text-center border border-dashed border-[var(--border)] rounded-[8px]">
                Yetki tanımlamak için önce düzenlenebilir bir kullanıcı oluşturun.
              </div>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {PERMISSION_LABELS.map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between gap-3 p-3 rounded-[8px] border border-[var(--border)] bg-[var(--bg-alt)] cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div style={{ fontWeight: 600, fontSize: '13px' }}>{item.label}</div>
                        <div className="ds-muted" style={{ fontSize: '12px' }}>
                          {item.desc}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={Boolean(permFlags[item.key])}
                        onChange={(e) =>
                          setPermFlags((prev) => ({
                            ...prev,
                            [item.key]: e.target.checked,
                          }))
                        }
                        style={{ width: '18px', height: '18px', accentColor: 'var(--accent)', flexShrink: 0 }}
                      />
                    </label>
                  ))}
                </div>

                {selectedTarget.role === 'admin' ? (
                  <div className="ds-muted p-4 text-center border border-dashed border-[var(--border)] rounded-[8px] text-xs">
                    Yönetici (Admin) rolündeki kullanıcılar varsayılan olarak tüm müşteri klasörlerini ve cihazlarını görür; modül yetkileri yukarıdan tek tek kısıtlanabilir.
                  </div>
                ) : folders.length === 0 ? (
                  <div className="ds-muted p-8 text-center border border-dashed border-[var(--border)] rounded-[8px]">
                    Henüz klasör veya cihaz bulunmuyor.
                  </div>
                ) : (
              <div className="ds-table-scroll flex-1 min-h-0 overflow-y-auto border border-[var(--border)] rounded-[8px]">
                <table className="ds-table" style={{ fontSize: '14px' }}>
                  <thead>
                    <tr>
                      <th>Klasör / Müşteri</th>
                      <th style={{ textAlign: 'center', width: '120px' }}>Cihaz Sayısı</th>
                      <th style={{ textAlign: 'center', width: '160px' }}>Tüm Klasör İzni</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderedFolderTree.map(({ folder: f, depth }) => {
                      const folderChecked = permFolderIds.includes(f.id);
                      const isOpen = Boolean(aclExpandedFolders[f.id]);
                      return (
                        <React.Fragment key={f.id}>
                          <tr style={{ backgroundColor: folderChecked ? 'var(--accent-soft)' : undefined }}>
                            <td style={{ verticalAlign: 'middle' }}>
                              <div className="flex items-center gap-2" style={{ paddingLeft: `${depth * 18}px` }}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAclExpandedFolders((prev) => ({
                                      ...prev,
                                      [f.id]: !prev[f.id],
                                    }))
                                  }
                                  className="inline-flex items-center gap-2 font-semibold text-left"
                                >
                                  {f.devices.length > 0 ? (
                                    isOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />
                                  ) : (
                                    <span style={{ width: '15px' }} />
                                  )}
                                  <Folder size={15} style={{ color: 'var(--accent)' }} />
                                  <span>{f.name}</span>
                                </button>
                              </div>
                            </td>
                            <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                              <span className="ds-badge">{f.devices.length}</span>
                            </td>
                            <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                              <input
                                type="checkbox"
                                checked={folderChecked}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setPermFolderIds((prev) =>
                                    checked
                                      ? Array.from(new Set([...prev, f.id]))
                                      : prev.filter((id) => id !== f.id),
                                  );
                                }}
                                style={{ width: '18px', height: '18px', accentColor: 'var(--accent)', cursor: 'pointer' }}
                              />
                            </td>
                          </tr>
                          {isOpen && f.devices.map((d) => {
                            const devChecked = folderChecked || permDeviceIds.includes(d.id);
                            return (
                              <tr key={d.id} style={{ backgroundColor: 'var(--bg-alt)' }}>
                                <td style={{ verticalAlign: 'middle', paddingLeft: `${depth * 18 + 42}px` }}>
                                  <span>{d.machineAlias}</span>{' '}
                                  <span className="ds-muted font-mono text-xs">({formatCode(d.aysDeskId)})</span>
                                </td>
                                <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                                  <span className="ds-muted text-xs">Cihaz</span>
                                </td>
                                <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                                  <input
                                    type="checkbox"
                                    disabled={folderChecked}
                                    checked={devChecked}
                                    onChange={(e) => {
                                      const checked = e.target.checked;
                                      setPermDeviceIds((prev) =>
                                        checked
                                          ? Array.from(new Set([...prev, d.id]))
                                          : prev.filter((id) => id !== d.id),
                                      );
                                    }}
                                    style={{ width: '16px', height: '16px', accentColor: 'var(--accent)', cursor: folderChecked ? 'not-allowed' : 'pointer' }}
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
                )}
              </>
            )}
          </div>
        );
      })()}

      {/* 4. API & WEBHOOK (ERP Entegrasyonu) */}
      {section === 'integration' && actorPerms.canManageIntegration && integration && (
        <div className="space-y-4">
          <div className="ds-prose">
            <h3 className="ds-h3">Harici sistem (ERP / CRM) entegrasyonu</h3>
            <p className="ds-muted" style={{ marginTop: '4px' }}>
              Bu bilgileri ERP sisteminizdeki <strong>ServiceConfiguration → AysDesk</strong> alanına
              girerek otomatik cihaz eşleşmesini etkinleştirebilirsiniz.
            </p>
          </div>

          <div className="space-y-4 max-w-xl">
            <div className="ds-field">
              <label className="ds-label">API anahtarı (X-AysDesk-Key)</label>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={integration.apiKey}
                  className="ds-input font-mono"
                  style={{ height: '40px', fontSize: '14px' }}
                />
                <button
                  type="button"
                  onClick={() => copyText('apikey', integration.apiKey)}
                  className="ds-btn ds-btn-secondary shrink-0"
                  style={{ height: '40px', fontSize: '14px' }}
                >
                  Kopyala
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveIntegration(true)}
                  className="ds-btn ds-btn-secondary shrink-0"
                  style={{ height: '40px', fontSize: '14px' }}
                >
                  Yenile
                </button>
              </div>
            </div>

            <div className="ds-field">
              <label className="ds-label">Varsayılan webhook URL (isteğe bağlı)</label>
              <input
                value={editWebhookUrl}
                onChange={(e) => setEditWebhookUrl(e.target.value)}
                placeholder="https://erp.ornekfirma.com/api/v1/CustomerManagement/CustomerRemoteConnections/complete-enrollment"
                className="ds-input"
                style={{ height: '40px', fontSize: '14px' }}
              />
            </div>

            <div className="ds-field">
              <label className="ds-label">Webhook gizli anahtarı (X-AysDesk-Integration-Key)</label>
              <div className="flex gap-2">
                <input
                  value={editWebhookSecret}
                  onChange={(e) => setEditWebhookSecret(e.target.value)}
                  className="ds-input font-mono"
                  style={{ height: '40px', fontSize: '14px' }}
                />
                <button
                  type="button"
                  onClick={() => copyText('whsecret', editWebhookSecret)}
                  className="ds-btn ds-btn-secondary shrink-0"
                  style={{ height: '40px', fontSize: '14px' }}
                >
                  Kopyala
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSaveIntegration(false)}
                className="ds-btn ds-btn-primary"
                style={{ height: '40px', fontSize: '14px' }}
              >
                Entegrasyon ayarlarını kaydet
              </button>
              <button
                type="button"
                onClick={handleTestIntegration}
                disabled={testingIntegration}
                className="ds-btn ds-btn-secondary"
                style={{ height: '40px', fontSize: '14px' }}
              >
                <RefreshCw size={15} className={testingIntegration ? 'animate-spin' : ''} />
                <span>{testingIntegration ? 'Test ediliyor...' : 'Bağlantıyı test et'}</span>
              </button>
            </div>

            {testResult && (
              <div
                role="status"
                style={{
                  border: `1px solid ${testResult.ok ? 'var(--success)' : 'var(--danger)'}`,
                  borderRadius: 'var(--radius)',
                  padding: '10px 14px',
                  fontSize: '14px',
                  color: testResult.ok ? 'var(--success)' : 'var(--danger)',
                }}
              >
                <strong>{testResult.ok ? 'Bağlantı başarılı: ' : 'Bağlantı hatası: '}</strong>
                {testResult.message}
                {typeof testResult.latencyMs === 'number' ? ` (${testResult.latencyMs} ms)` : ''}
              </div>
            )}
          </div>
        </div>
      )}
      </div>

      {/* Yeni Kullanıcı Oluşturma Modalı */}
      {createUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateUser}
            className="ds-card w-full max-w-md space-y-4"
            style={{ backgroundColor: 'var(--bg)' }}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
              <h3 className="ds-h3">Yeni Kullanıcı Oluştur</h3>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setCreateUserModalOpen(false)}
                className="ds-icon-btn"
                style={{ width: '34px', height: '34px', border: 0 }}
              >
                <X size={16} />
              </button>
            </div>
            {teamError && (
              <p role="alert" className="ds-field-error">
                {teamError}
              </p>
            )}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1 ds-muted">Ad Soyad</label>
                <input
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Örn: Ahmet Yılmaz"
                  className="ds-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 ds-muted">E-posta</label>
                <input
                  required
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="personel@firma.com"
                  className="ds-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 ds-muted">Şifre (en az 6 karakter)</label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={newUserPass}
                  onChange={(e) => setNewUserPass(e.target.value)}
                  placeholder="••••••"
                  className="ds-input"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1 ds-muted">Yetki Rolü</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as 'agent' | 'admin' | 'superadmin')}
                  className="ds-select"
                >
                  <option value="agent">Kullanıcı (Destek Personeli)</option>
                  <option value="admin">Yönetici (Admin)</option>
                  {isSuperAdmin && <option value="superadmin">Süper Admin (Tam Yetkili)</option>}
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setCreateUserModalOpen(false)}
                className="ds-btn ds-btn-secondary"
              >
                Vazgeç
              </button>
              <button type="submit" className="ds-btn ds-btn-primary">
                <UserPlus size={15} />
                <span>Hesap Oluştur</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Kullanıcı Düzenleme Modalı */}
      {editUserModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEditUser}
            className="ds-card w-full max-w-md space-y-4"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
              <div className="min-w-0">
                <h3 className="ds-h3 truncate">Kullanıcıyı Düzenle</h3>
                <p className="ds-muted text-xs truncate">{editUserModal.user.email}</p>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setEditUserModal(null)}
                className="ds-icon-btn"
                style={{ width: '34px', height: '34px', border: 0 }}
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1 ds-muted">Ad Soyad</label>
                <input
                  required
                  value={editUserModal.fullName}
                  onChange={(e) => setEditUserModal({ ...editUserModal, fullName: e.target.value })}
                  className="ds-input"
                />
              </div>
              {editUserModal.user.role !== 'owner' && (editUserModal.user.role !== 'superadmin' || isSuperAdmin) && (
                <>
                  <div>
                    <label className="block text-xs font-medium mb-1 ds-muted">Yetki Rolü</label>
                    <select
                      value={editUserModal.role}
                      onChange={(e) =>
                        setEditUserModal({
                          ...editUserModal,
                          role: e.target.value as 'agent' | 'admin' | 'superadmin',
                        })
                      }
                      className="ds-select"
                    >
                      <option value="agent">Kullanıcı (Destek Personeli)</option>
                      <option value="admin">Yönetici (Admin)</option>
                      {isSuperAdmin && <option value="superadmin">Süper Admin (Tam Yetkili)</option>}
                    </select>
                  </div>
                  <label className="flex items-center justify-between gap-2 py-1 text-sm cursor-pointer">
                    <span>Hesap Aktif</span>
                    <input
                      type="checkbox"
                      checked={editUserModal.isActive}
                      onChange={(e) =>
                        setEditUserModal({ ...editUserModal, isActive: e.target.checked })
                      }
                      style={{ width: '18px', height: '18px', accentColor: 'var(--accent)' }}
                    />
                  </label>
                </>
              )}
              <div>
                <label className="block text-xs font-medium mb-1 ds-muted">
                  Yeni Şifre (değiştirmek için en az 6 karakter girin)
                </label>
                <input
                  type="password"
                  minLength={6}
                  value={editUserModal.newPassword}
                  onChange={(e) =>
                    setEditUserModal({ ...editUserModal, newPassword: e.target.value })
                  }
                  placeholder="Boş bırakılırsa mevcut şifre korunur"
                  className="ds-input"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setEditUserModal(null)}
                className="ds-btn ds-btn-secondary"
              >
                Vazgeç
              </button>
              <button type="submit" disabled={savingEditUser} className="ds-btn ds-btn-primary">
                {savingEditUser ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Şifreli Cihaz Bağlantı Yöntemi Seçimi */}
      {connectPromptDevice && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="ds-card w-full max-w-sm space-y-4" style={{ backgroundColor: 'var(--bg)' }}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="ds-h3 truncate">
                  {connectPromptDevice.folderName} — {connectPromptDevice.device.machineAlias}
                </h3>
                <p className="ds-muted font-mono mt-1">
                  {formatCode(connectPromptDevice.device.aysDeskId)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setConnectPromptDevice(null)}
                className="ds-icon-btn"
                style={{ width: '36px', height: '36px', border: 0 }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  const { device, folderName } = connectPromptDevice;
                  setConnectPromptDevice(null);
                  onConnect(
                    device.aysDeskId,
                    device.unattendedPassword || undefined,
                    `${folderName} — ${device.machineAlias}`,
                  );
                }}
                className="ds-btn ds-btn-primary"
                style={{ width: '100%' }}
              >
                <KeyRound size={16} />
                <span>Kayıtlı şifre ile giriş yap</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const { device, folderName } = connectPromptDevice;
                  setConnectPromptDevice(null);
                  onConnect(device.aysDeskId, undefined, `${folderName} — ${device.machineAlias}`);
                }}
                className="ds-btn ds-btn-secondary"
                style={{ width: '100%' }}
              >
                <Monitor size={16} />
                <span>İstek ile giriş yap</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hesabı Kalıcı Olarak Silme Modalı (Apple 5.1.1(v)) */}
      {deleteAccountModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleDeleteOwnAccount}
            className="ds-card w-full max-w-md space-y-4"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
              <h3 className="ds-h3" style={{ color: 'var(--danger)' }}>
                Hesabı Kalıcı Olarak Sil
              </h3>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setDeleteAccountModalOpen(false)}
                className="ds-icon-btn"
                style={{ width: '34px', height: '34px', border: 0 }}
              >
                <X size={16} />
              </button>
            </div>
            <p className="ds-muted" style={{ fontSize: '13px', lineHeight: 1.5 }}>
              {session.user.role === 'owner'
                ? 'Organizasyon sahibi olduğunuz için hesabınızı sildiğinizde organizasyonunuz, kayıtlı cihazlar, kurulum linkleri ve tüm alt kullanıcı hesapları kalıcı olarak silinecektir. Bu işlem geri alınamaz.'
                : 'Pro kullanıcı hesabınız ve erişim yetkileriniz kalıcı olarak silinecektir. Bu işlem geri alınamaz.'}
            </p>
            {deleteAccountError && (
              <p role="alert" className="ds-field-error">
                {deleteAccountError}
              </p>
            )}
            <div className="ds-field">
              <label htmlFor="del-acc-pass" className="ds-label">
                Onaylamak için şifrenizi girin
              </label>
              <input
                id="del-acc-pass"
                type="password"
                required
                value={deleteAccountPassword}
                onChange={(e) => setDeleteAccountPassword(e.target.value)}
                placeholder="••••••••"
                className="ds-input"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setDeleteAccountModalOpen(false)}
                className="ds-btn ds-btn-secondary"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={deletingAccount}
                className="ds-btn ds-btn-primary"
                style={{ backgroundColor: 'var(--danger)', borderColor: 'var(--danger)' }}
              >
                {deletingAccount ? 'Siliniyor...' : 'Hesabımı Kalıcı Sil'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Kayıtlı Cihaz Düzenleme Modalı */}
      {editDeviceModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDeviceEdit}
            className="ds-card w-full max-w-md space-y-4"
            style={{ backgroundColor: 'var(--bg)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="ds-h3">Cihaz bilgilerini düzenle</h3>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setEditDeviceModal(null)}
                className="ds-icon-btn"
                style={{ width: '36px', height: '36px', border: 0 }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <div className="ds-field">
                <label className="ds-label">Makine adı</label>
                <input
                  required
                  value={editDeviceModal.machineAlias}
                  onChange={(e) => setEditDeviceModal({ ...editDeviceModal, machineAlias: e.target.value })}
                  className="ds-input"
                />
              </div>
              <div className="ds-field">
                <label className="ds-label">AysDesk kodu</label>
                <input
                  required
                  value={editDeviceModal.aysDeskId}
                  onChange={(e) => setEditDeviceModal({ ...editDeviceModal, aysDeskId: e.target.value })}
                  className="ds-input font-mono"
                />
              </div>
              <div className="ds-field">
                <label className="ds-label">Müşteri klasörü</label>
                <select
                  value={editDeviceModal.folderId}
                  onChange={(e) => setEditDeviceModal({ ...editDeviceModal, folderId: e.target.value })}
                  className="ds-select"
                >
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
              {actorPerms.canViewSavedPasswords && (
                <div className="ds-field">
                  <label className="ds-label">Erişim şifresi</label>
                  <input
                    value={editDeviceModal.unattendedPassword}
                    onChange={(e) =>
                      setEditDeviceModal({
                        ...editDeviceModal,
                        unattendedPassword: e.target.value,
                        updatePassword: true,
                      })
                    }
                    placeholder="Boş bırakırsanız şifre kaldırılır"
                    className="ds-input"
                  />
                </div>
              )}
              <div className="ds-field">
                <label className="ds-label">Açıklama (en fazla 20 karakter)</label>
                <input
                  value={editDeviceModal.notes}
                  maxLength={20}
                  onChange={(e) => setEditDeviceModal({ ...editDeviceModal, notes: e.target.value.slice(0, 20) })}
                  placeholder="Kısa açıklama"
                  className="ds-input"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditDeviceModal(null)}
                className="ds-btn ds-btn-secondary"
              >
                Vazgeç
              </button>
              <button type="submit" className="ds-btn ds-btn-primary">
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Yeni İndirme Linki Oluşturma Modalı */}
      {createLinkModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateLink}
            className="ds-card w-full max-w-md space-y-4"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border)]">
              <h3 className="ds-h3">Yeni İndirme Linki Oluştur</h3>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => {
                  setCreateLinkModalOpen(false);
                  setCreatedLinkUrl(null);
                }}
                className="ds-icon-btn"
                style={{ width: '34px', height: '34px', border: 0 }}
              >
                <X size={16} />
              </button>
            </div>

            {createdLinkUrl ? (
              <div className="space-y-4">
                <div className="p-3 border border-[var(--border)] rounded-[8px] bg-[var(--bg-alt)] space-y-2">
                  <div className="text-xs font-semibold" style={{ color: 'var(--success)' }}>
                    Kurulum linki oluşturuldu
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <code className="ds-inline-code truncate flex-1">{createdLinkUrl}</code>
                    <button
                      type="button"
                      onClick={() => copyText('created-link', createdLinkUrl)}
                      className="ds-btn ds-btn-secondary shrink-0"
                      style={{ height: '34px', fontSize: '13px' }}
                    >
                      {copiedKey === 'created-link' ? (
                        <Check size={14} style={{ color: 'var(--success)' }} />
                      ) : (
                        <Copy size={14} />
                      )}
                      <span>{copiedKey === 'created-link' ? 'Kopyalandı' : 'Kopyala'}</span>
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setCreatedLinkUrl(null)}
                    className="ds-btn ds-btn-secondary"
                  >
                    Yeni Link Oluştur
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateLinkModalOpen(false);
                      setCreatedLinkUrl(null);
                    }}
                    className="ds-btn ds-btn-primary"
                  >
                    Kapat
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div className="ds-field">
                    <label className="ds-label">Mevcut müşteri klasörü</label>
                    <select
                      value={linkFolderId}
                      onChange={(e) => setLinkFolderId(e.target.value)}
                      className="ds-select"
                    >
                      <option value="">-- Yeni müşteri adı gir --</option>
                      {folders.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {!linkFolderId && (
                    <div className="ds-field">
                      <label className="ds-label">Müşteri adı</label>
                      <input
                        required
                        value={linkCustomerName}
                        onChange={(e) => setLinkCustomerName(e.target.value)}
                        placeholder="Örn: Örnek A.Ş."
                        className="ds-input"
                      />
                    </div>
                  )}
                  <div className="ds-field">
                    <label className="ds-label">Makine adı</label>
                    <input
                      required
                      value={linkAlias}
                      onChange={(e) => setLinkAlias(e.target.value)}
                      placeholder="Örn: Ana Sunucu"
                      className="ds-input"
                    />
                  </div>
                  {actorPerms.canCreateServiceLinks && (
                    <div className="ds-field">
                      <label className="ds-label">Kurulum türü</label>
                      <select
                        value={linkInstallType}
                        onChange={(e) => setLinkInstallType(e.target.value === 'service' ? 'service' : 'exe')}
                        className="ds-select"
                      >
                        <option value="exe">EXE (Standart İstemci)</option>
                        <option value="service">Servis (Windows Servisi)</option>
                      </select>
                    </div>
                  )}
                  <div className="ds-field">
                    <label className="ds-label">
                      {linkInstallType === 'service'
                        ? 'Otomatik erişim şifresi (Zorunlu, en az 4 karakter)'
                        : 'Otomatik şifre (isteğe bağlı)'}
                    </label>
                    <input
                      required={linkInstallType === 'service'}
                      minLength={linkInstallType === 'service' ? 4 : undefined}
                      value={linkPass}
                      onChange={(e) => setLinkPass(e.target.value)}
                      placeholder={linkInstallType === 'service' ? 'En az 4 karakterli şifre' : 'Boş bırakılabilir'}
                      className="ds-input"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setCreateLinkModalOpen(false)}
                    className="ds-btn ds-btn-secondary"
                  >
                    Vazgeç
                  </button>
                  <button type="submit" className="ds-btn ds-btn-primary">
                    Link Oluştur
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
};
