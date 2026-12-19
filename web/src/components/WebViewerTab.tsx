import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Ban,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  EyeOff,
  FileText,
  FileUp,
  Folder,
  FolderPlus,
  Keyboard,
  Lock,
  Maximize2,
  MessageSquare,
  Minimize2,
  Monitor,
  MoreHorizontal,
  MousePointerClick,
  Paperclip,
  Pencil,
  PhoneOff,
  Plus,
  Send,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  User,
  Wifi,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  ConnectionHistoryEntry,
  RemoteControlEvent,
  SavedDevice,
  ScreenInfo,
  SessionPermissions,
  SignalMessage,
} from '@aysdesk/shared';
import { BinaryFrameAssembler, formatAysId, normalizeVideoPointer } from '@aysdesk/shared';

interface Props {
  initialTargetId?: string;
  initialPassword?: string;
  initialIsPro?: boolean;
  autoConnect?: boolean;
  onAutoConnectConsumed?: () => void;
  serverUrl: string;
}

interface IncomingReq {
  sessionId: string;
  fromId: string;
  requesterName: string;
  requesterAvatar?: string;
  requesterIp: string;
  passwordValid: boolean;
}

interface PendingOutgoing {
  targetId: string;
  sessionId: string;
  targetName: string;
  targetAvatar?: string;
  targetHasPassword: boolean;
  autoConnecting?: boolean;
}

function resizeAvatarFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas error'));
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = String(reader.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

interface ChatItem {
  id: string;
  sender: string;
  isMe: boolean;
  timestamp: string;
  text?: string;
  file?: {
    name: string;
    size: number;
    mime: string;
    dataUrl: string;
  };
}

const DEVICES_KEY = 'aysdesk_web_saved_devices';
const FOLDERS_KEY = 'aysdesk_web_folders';
const HISTORY_KEY = 'aysdesk_connection_history_v1';

function formatHistoryDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h} sa ${m} dk`;
  if (m > 0) return `${m} dk ${rem} sn`;
  return `${rem} sn`;
}
const BLOCKED_CURSOR_CSS = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cpath d='M3 2L17 12.5L10.5 14L7.5 20.5L3 2Z' fill='%238E8E93' fill-opacity='0.48' stroke='%23FFFFFF' stroke-opacity='0.7' stroke-width='1.4' stroke-linejoin='round'/%3E%3Ccircle cx='21' cy='21' r='7.5' fill='%23FFFFFF' stroke='%23FF3B30' stroke-width='2.4'/%3E%3Cline x1='16' y1='16' x2='26' y2='26' stroke='%23FF3B30' stroke-width='2.4' stroke-linecap='round'/%3E%3C/svg%3E") 3 2, not-allowed`;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const WebViewerTab: React.FC<Props> = ({
  initialTargetId = '',
  initialPassword = '',
  initialIsPro = false,
  autoConnect = false,
  onAutoConnectConsumed,
  serverUrl,
}) => {
  const [wsConnected, setWsConnected] = useState(false);
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [myId, setMyId] = useState('');
  const [copied, setCopied] = useState(false);

  const [targetId, setTargetId] = useState(initialTargetId);
  const [password, setPassword] = useState('');
  const [statusText, setStatusText] = useState('Sunucuya bağlanıyor...');
  const [errorText, setErrorText] = useState('');

  const [inSession, setInSession] = useState(false);
  const [sessionRole, setSessionRole] = useState<'viewer' | 'host' | null>(null);
  const [activePeerId, setActivePeerId] = useState('');
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [remoteFrameUrl, setRemoteFrameUrl] = useState<string>('');
  const [remoteFrameDims, setRemoteFrameDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [cursorOwner, setCursorOwner] = useState<'remote' | 'host'>('remote');
  const [cursorBlocked, setCursorBlocked] = useState(false);
  const lastFrameObjUrlRef = useRef<string>('');
  const frameAssemblerRef = useRef<BinaryFrameAssembler>(new BinaryFrameAssembler());
  const [incoming, setIncoming] = useState<IncomingReq | null>(null);
  const [pendingOutgoing, setPendingOutgoing] = useState<PendingOutgoing | null>(null);
  const [modalPassword, setModalPassword] = useState('');
  const [modalPasswordErr, setModalPasswordErr] = useState('');
  const [preChatLogs, setPreChatLogs] = useState<ChatItem[]>([]);
  const [preChatInput, setPreChatInput] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [nickname, setNickname] = useState(() => localStorage.getItem('aysdesk_web_nickname') || '');
  const [avatarDataUrl, setAvatarDataUrl] = useState(() => localStorage.getItem('aysdesk_web_avatar') || '');
  const [blockedIds, setBlockedIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('aysdesk_web_blocked_ids') || '[]') as string[];
    } catch {
      return [];
    }
  });
  const [newBlockId, setNewBlockId] = useState('');
  const [confirmBlockReq, setConfirmBlockReq] = useState<IncomingReq | null>(null);
  const [perms, setPerms] = useState<SessionPermissions>({
    controlInput: true,
    clipboard: true,
    fileTransfer: true,
    audio: true,
    privacyScreen: false,
  });

  // Önceki bağlantılar & Klasörlü Favoriler
  const [savedDevices, setSavedDevices] = useState<SavedDevice[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(DEVICES_KEY) || '[]') as SavedDevice[];
    } catch {
      return [];
    }
  });
  const [folders, setFolders] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(FOLDERS_KEY) || '["Genel"]') as string[];
      return Array.from(new Set(['Genel', ...parsed.filter((f) => typeof f === 'string' && f.trim())]));
    } catch {
      return ['Genel'];
    }
  });
  const [deviceTab, setDeviceTab] = useState<'favorites' | 'recent' | 'history'>('recent');
  const [connectionHistory, setConnectionHistory] = useState<ConnectionHistoryEntry[]>(() => {
    try {
      if (initialIsPro || new URLSearchParams(window.location.search).get('pro') === '1') {
        return [];
      }
      const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(parsed) ? (parsed as ConnectionHistoryEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [selectedFolder, setSelectedFolder] = useState<string>('ALL');
  const [addingFolder, setAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editDeviceModal, setEditDeviceModal] = useState<{
    isNew: boolean;
    id: string;
    alias: string;
    password: string;
    favorite: boolean;
    folder: string;
  } | null>(null);

  const [chatOpen, setChatOpen] = useState(false);
  const [unreadChat, setUnreadChat] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [chatLogs, setChatLogs] = useState<ChatItem[]>([]);
  const [remoteScreens, setRemoteScreens] = useState<ScreenInfo[]>([]);
  const [activeScreenIdx, setActiveScreenIdx] = useState(0);
  const [privacyEnabled, setPrivacyEnabled] = useState(false);
  const [canUsePrivacy, setCanUsePrivacy] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toolbarHidden, setToolbarHidden] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [toastText, setToastText] = useState('');
  const [reversePrompt, setReversePrompt] = useState<{
    sessionId: string;
    requesterId: string;
    requesterName: string;
  } | null>(null);
  const [disconnectAlert, setDisconnectAlert] = useState('');

  const wsRef = useRef<WebSocket | null>(null);
  const pingSentAtRef = useRef<number | null>(null);
  const pingSamplesRef = useRef<number[]>([]);
  const lastMouseMoveSentRef = useRef<number>(0);
  const blockedIdsRef = useRef<string[]>(blockedIds);
  const nicknameRef = useRef<string>(nickname);
  const avatarRef = useRef<string>(avatarDataUrl);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const framesDcRef = useRef<RTCDataChannel | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const mobileKeyInputRef = useRef<HTMLInputElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const sessionIdRef = useRef<string>('');
  const peerIdRef = useRef<string>('');
  const pendingTargetIdRef = useRef<string>('');
  const pendingPasswordRef = useRef<string>('');
  const isProSessionRef = useRef<boolean>(
    Boolean(initialIsPro || new URLSearchParams(window.location.search).get('pro') === '1'),
  );
  const pendingIsProRef = useRef<boolean>(isProSessionRef.current);
  const myIdRef = useRef<string>('');
  const chatOpenRef = useRef<boolean>(false);
  const localDisconnectRef = useRef<boolean>(false);
  const wasInSessionRef = useRef<boolean>(false);
  const disconnectGraceRef = useRef<number | null>(null);
  const zoomRef = useRef<number>(1);
  const panRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pendingIceRef = useRef<RTCIceCandidateInit[]>([]);
  const iceServersRef = useRef<RTCIceServer[]>([{ urls: 'stun:stun.l.google.com:19302' }]);
  const fileBuffersRef = useRef<
    Map<string, { name: string; size: number; mime: string; delivery: 'chat' | 'direct'; chunks: string[] }>
  >(new Map());

  const touchStateRef = useRef<{
    startX: number;
    startY: number;
    moved: boolean;
    longPressTimer: number | null;
    longPressed: boolean;
    pinchStartDist: number | null;
    pinchStartZoom: number;
    twoFingerMidX: number | null;
    twoFingerMidY: number | null;
    twoFingerMoved: boolean;
  }>({
    startX: 0,
    startY: 0,
    moved: false,
    longPressTimer: null,
    longPressed: false,
    pinchStartDist: null,
    pinchStartZoom: 1,
    twoFingerMidX: null,
    twoFingerMidY: null,
    twoFingerMoved: false,
  });

  useEffect(() => {
    zoomRef.current = zoom;
    if (zoom <= 1) setPan({ x: 0, y: 0 });
  }, [zoom]);

  useEffect(() => {
    panRef.current = pan;
  }, [pan]);

  useEffect(() => {
    chatOpenRef.current = chatOpen;
    if (chatOpen) setUnreadChat(0);
  }, [chatOpen]);

  useEffect(() => {
    myIdRef.current = myId;
  }, [myId]);

  const autoConnectConsumedRef = useRef<string>('');

  useEffect(() => {
    if (initialTargetId) {
      setTargetId(formatAysId(initialTargetId));
    }
    if (initialPassword) {
      setPassword(initialPassword);
    }
  }, [initialTargetId, initialPassword]);

  // URL (?id=123456789&pass=...&auto=1) veya Pro panelinden gelen tek tıkla otomatik bağlantı
  useEffect(() => {
    if (!wsConnected || !myId || inSession) return;
    const params = new URLSearchParams(window.location.search);
    const urlConnect = (params.get('id') || params.get('connect') || '').replace(/\D/g, '');
    const urlPass = params.get('pass') || '';
    const urlPro = params.get('pro') === '1';
    const urlAuto = params.get('auto') === '1' || Boolean(urlConnect);

    const targetRaw = (initialTargetId || urlConnect).replace(/\D/g, '');
    let handoffPass = '';
    let handoffPro = false;
    if (targetRaw.length === 9) {
      try {
        const rawHandoff = localStorage.getItem(`aysdesk_handoff_${targetRaw}`);
        if (rawHandoff) {
          localStorage.removeItem(`aysdesk_handoff_${targetRaw}`);
          const parsed = JSON.parse(rawHandoff) as { pass?: string; pro?: boolean; exp?: number };
          if (!parsed.exp || parsed.exp > Date.now()) {
            if (!initialPassword && !urlPass && parsed?.pass) handoffPass = parsed.pass;
            if (parsed?.pro) handoffPro = true;
          }
        }
      } catch {
        // ignore
      }
    }
    const passRaw = initialPassword || urlPass || handoffPass;
    const launchAsPro = Boolean(initialIsPro || urlPro || handoffPro);
    if (launchAsPro) isProSessionRef.current = true;
    const shouldAuto = Boolean((initialTargetId && autoConnect) || (urlConnect && urlAuto));

    if (!shouldAuto || targetRaw.length !== 9) return;
    const key = `${targetRaw}:${passRaw}:${launchAsPro ? '1' : '0'}`;
    if (autoConnectConsumedRef.current === key) return;
    autoConnectConsumedRef.current = key;

    setTargetId(formatAysId(targetRaw));
    if (passRaw) setPassword(passRaw);
    if (urlConnect) {
      try {
        window.history.replaceState({}, '', window.location.pathname);
      } catch {
        // ignore
      }
    }
    onAutoConnectConsumed?.();
    initiateConnect(targetRaw, passRaw || undefined, launchAsPro);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wsConnected, myId, inSession, initialTargetId, initialPassword, initialIsPro, autoConnect]);

  useEffect(() => {
    const vid = videoRef.current;
    if (vid && remoteStream) {
      vid.srcObject = remoteStream;
      vid.play().catch(() => {});
    }
  }, [remoteStream, inSession, sessionRole]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    const onUnload = () => {
      if (sessionIdRef.current && wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'session-end',
            sessionId: sessionIdRef.current,
            targetId: peerIdRef.current,
            reason: 'Karşı taraf uygulamayı kapattı.',
          }),
        );
        wsRef.current.close();
      }
    };
    const onBlur = () => {
      if (dcRef.current?.readyState === 'open') {
        dcRef.current.send(JSON.stringify({ type: 'release-modifiers' }));
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('blur', onBlur);
    window.addEventListener('beforeunload', onUnload);
    window.addEventListener('pagehide', onUnload);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('beforeunload', onUnload);
      window.removeEventListener('pagehide', onUnload);
    };
  }, []);

  useEffect(() => {
    blockedIdsRef.current = blockedIds;
    localStorage.setItem('aysdesk_web_blocked_ids', JSON.stringify(blockedIds));
  }, [blockedIds]);

  useEffect(() => {
    nicknameRef.current = nickname;
    avatarRef.current = avatarDataUrl;
  }, [nickname, avatarDataUrl]);

  // 2 dakikalık (120 sn) sessiz zaman aşımı (ekranda geri sayım gösterilmez)
  useEffect(() => {
    if (!pendingOutgoing) return;
    const target = pendingOutgoing.targetId;
    const timer = window.setTimeout(() => {
      sendSignal({
        type: 'connect-cancel',
        targetId: target,
        reason: 'Bağlantı isteği zaman aşımına uğradı.',
      });
      pendingTargetIdRef.current = '';
      setPendingOutgoing(null);
      setPreChatLogs([]);
      setModalPassword('');
      setModalPasswordErr('');
      setErrorText('Karşı taraftan 2 dakika içinde yanıt alınamadı.');
      setStatusText('Hazır');
    }, 120_000);
    return () => window.clearTimeout(timer);
  }, [pendingOutgoing?.targetId, pendingOutgoing?.sessionId]);

  const persistDevices = (next: SavedDevice[]) => {
    setSavedDevices(next);
    localStorage.setItem(DEVICES_KEY, JSON.stringify(next));
  };

  const persistFolders = (next: string[]) => {
    const clean = Array.from(new Set(['Genel', ...next.map((f) => f.trim()).filter(Boolean)]));
    setFolders(clean);
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(clean));
  };

  const handleAddFolder = () => {
    const name = newFolderName.trim();
    if (!name) return;
    if (!folders.includes(name)) {
      persistFolders([...folders, name]);
    }
    setSelectedFolder(name);
    setNewFolderName('');
    setAddingFolder(false);
  };

  const handleDeleteFolder = (folderName: string) => {
    if (folderName === 'Genel') return;
    persistFolders(folders.filter((f) => f !== folderName));
    setSavedDevices((prev) => {
      const next = prev.map((d) => (d.folder === folderName ? { ...d, folder: 'Genel' } : d));
      localStorage.setItem(DEVICES_KEY, JSON.stringify(next));
      return next;
    });
    if (selectedFolder === folderName) setSelectedFolder('ALL');
  };

  const rememberDevice = (id: string, usedPassword?: string) => {
    const clean = id.replace(/\D/g, '');
    if (clean.length !== 9) return;
    setSavedDevices((prev) => {
      const existing = prev.find((d) => d.id === clean);
      const updated: SavedDevice = {
        id: clean,
        alias: existing?.alias || `Cihaz ${clean.slice(-4)}`,
        password: usedPassword || existing?.password || '',
        favorite: existing?.favorite || false,
        folder: existing?.folder,
        lastConnectedAt: new Date().toISOString(),
      };
      const merged = [updated, ...prev.filter((d) => d.id !== clean)];
      const favs = merged.filter((d) => d.favorite);
      const recentsOnly = merged.filter((d) => !d.favorite).slice(0, 30);
      const next = [...favs, ...recentsOnly];
      localStorage.setItem(DEVICES_KEY, JSON.stringify(next));
      return next;
    });
  };

  const showToast = (msg: string) => {
    setToastText(msg);
    setTimeout(() => setToastText(''), 3200);
  };

  const sendSignal = (msg: SignalMessage) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  };

  const sendControl = (evt: RemoteControlEvent) => {
    if (dcRef.current && dcRef.current.readyState === 'open') {
      dcRef.current.send(JSON.stringify(evt));
    } else if (
      sessionIdRef.current &&
      peerIdRef.current &&
      wsRef.current &&
      wsRef.current.readyState === WebSocket.OPEN
    ) {
      sendSignal({
        type: 'relay-control',
        sessionId: sessionIdRef.current,
        targetId: peerIdRef.current,
        event: evt,
      });
    }
  };

  const clearGraceTimer = () => {
    if (disconnectGraceRef.current) {
      window.clearTimeout(disconnectGraceRef.current);
      disconnectGraceRef.current = null;
    }
  };

  const cleanupPeer = (reason?: string) => {
    clearGraceTimer();
    const hadSession = wasInSessionRef.current;
    wasInSessionRef.current = false;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    if (framesDcRef.current) {
      framesDcRef.current.onclose = null;
      framesDcRef.current.close();
      framesDcRef.current = null;
    }
    if (dcRef.current) {
      dcRef.current.onclose = null;
      dcRef.current.close();
      dcRef.current = null;
    }
    if (pcRef.current) {
      pcRef.current.onconnectionstatechange = null;
      pcRef.current.oniceconnectionstatechange = null;
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    pendingIceRef.current = [];
    fileBuffersRef.current.clear();
    frameAssemblerRef.current.reset();
    if (lastFrameObjUrlRef.current) {
      URL.revokeObjectURL(lastFrameObjUrlRef.current);
      lastFrameObjUrlRef.current = '';
    }
    setRemoteFrameUrl('');
    setCursorOwner('remote');
    setCursorBlocked(false);
    setRemoteStream(null);
    setRemoteScreens([]);
    setActiveScreenIdx(0);
    setPrivacyEnabled(false);
    setCanUsePrivacy(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setToolbarHidden(false);
    setInSession(false);
    setSessionRole(null);
    setActivePeerId('');
    sessionIdRef.current = '';
    peerIdRef.current = '';

    if (hadSession && !localDisconnectRef.current && reason) {
      setDisconnectAlert(reason);
    }
    localDisconnectRef.current = false;
  };

  const flushPendingIce = async (pc: RTCPeerConnection) => {
    const queued = [...pendingIceRef.current];
    pendingIceRef.current = [];
    for (const c of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(c));
      } catch {
        // ignore
      }
    }
  };

  const createPeerConnection = (remoteId: string, sessionId: string) => {
    const pc = new RTCPeerConnection({ iceServers: iceServersRef.current, iceCandidatePoolSize: 10 });
    pcRef.current = pc;

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        sendSignal({
          type: 'webrtc-ice',
          sessionId,
          targetId: remoteId,
          candidate: e.candidate,
        });
      }
    };

    pc.ontrack = (e) => {
      const stream = e.streams[0] || new MediaStream([e.track]);
      setRemoteStream(stream);
      setStatusText('Bağlandı · Canlı WebRTC Akışı');
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') {
        clearGraceTimer();
        setStatusText('Bağlandı · Şifreli WebRTC Akışı');
      } else if (pc.connectionState === 'disconnected') {
        setStatusText('Bağlantı yeniden kuruluyor...');
        clearGraceTimer();
        disconnectGraceRef.current = window.setTimeout(() => {
          if (pcRef.current && pcRef.current.connectionState !== 'connected') {
            if (wsRef.current?.readyState === WebSocket.OPEN && sessionIdRef.current) {
              setStatusText('Bağlandı · Güvenli Sunucu Relay');
            } else {
              cleanupPeer('Ağ bağlantısı kesildi (zaman aşımı).');
              setStatusText('Çevrimiçi · Bağlantıya hazır');
            }
          }
        }, 3500);
      } else if (pc.connectionState === 'failed') {
        if (wsRef.current?.readyState === WebSocket.OPEN && sessionIdRef.current) {
          setStatusText('Bağlandı · Güvenli Sunucu Relay');
        } else {
          cleanupPeer('Ağ bağlantısı kurulamadı veya kesildi.');
          setStatusText('Çevrimiçi · Bağlantıya hazır');
        }
      }
    };

    return pc;
  };

  const wireDataChannel = (dc: RTCDataChannel) => {
    dc.binaryType = 'arraybuffer';
    dcRef.current = dc;
    dc.onmessage = async (ev) => {
      if (ev.data instanceof ArrayBuffer || ev.data instanceof Blob) {
        const buf = ev.data instanceof ArrayBuffer ? ev.data : await ev.data.arrayBuffer();
        const assembled = frameAssemblerRef.current.push(buf);
        if (assembled) {
          const nextUrl = URL.createObjectURL(assembled);
          if (lastFrameObjUrlRef.current) URL.revokeObjectURL(lastFrameObjUrlRef.current);
          lastFrameObjUrlRef.current = nextUrl;
          setRemoteFrameUrl(nextUrl);
          sendControl({ type: 'frame-ack', seq: 0 });
        }
        return;
      }
      if (typeof ev.data !== 'string') return;
      try {
        const evt = JSON.parse(ev.data) as RemoteControlEvent;
        if (evt.type === 'cursor-owner') {
          setCursorOwner(evt.owner);
          return;
        }
        if (evt.type === 'cursor-blocked') {
          setCursorBlocked(evt.blocked);
          return;
        }
        if (evt.type === 'chat') {
          setChatLogs((prev) => [
            ...prev,
            { id: `${Date.now()}-${Math.random()}`, sender: evt.sender, isMe: false, text: evt.text, timestamp: evt.timestamp },
          ]);
          if (!chatOpenRef.current) setUnreadChat((n) => n + 1);
        } else if (evt.type === 'clipboard-sync' && navigator.clipboard) {
          navigator.clipboard.writeText(evt.text).catch(() => {});
        } else if (evt.type === 'screens-list') {
          setRemoteScreens(evt.screens);
          setActiveScreenIdx(evt.activeIndex);
        } else if (evt.type === 'file-start') {
          fileBuffersRef.current.set(evt.transferId, {
            name: evt.name,
            size: evt.size,
            mime: evt.mime || 'application/octet-stream',
            delivery: evt.delivery || 'chat',
            chunks: [],
          });
          showToast(`Dosya alınıyor: ${evt.name}`);
        } else if (evt.type === 'file-chunk') {
          const entry = fileBuffersRef.current.get(evt.transferId);
          if (entry) entry.chunks[evt.index] = evt.dataBase64;
        } else if (evt.type === 'file-end') {
          const entry = fileBuffersRef.current.get(evt.transferId);
          if (!entry) return;
          fileBuffersRef.current.delete(evt.transferId);
          const dataUrl = `data:${entry.mime};base64,${entry.chunks.join('')}`;

          if (entry.delivery === 'direct') {
            const a = document.createElement('a');
            a.href = dataUrl;
            a.download = entry.name;
            a.click();
            showToast(`İndirildi: ${entry.name}`);
          } else {
            const timestamp = new Date().toLocaleTimeString('tr-TR', {
              hour: '2-digit',
              minute: '2-digit',
            });
            setChatLogs((prev) => [
              ...prev,
              {
                id: `${Date.now()}-${Math.random()}`,
                sender: 'Karşı Taraf',
                isMe: false,
                timestamp,
                file: { name: entry.name, size: entry.size, mime: entry.mime, dataUrl },
              },
            ]);
            if (!chatOpenRef.current) setUnreadChat((n) => n + 1);
            showToast(`Sohbete yeni dosya yüklendi: ${entry.name}`);
          }
        }
      } catch {
        // ignore
      }
    };
  };

  const sendFile = async (file: File, delivery: 'chat' | 'direct') => {
    const CHUNK = 32 * 1024;
    const transferId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const total = Math.ceil(bytes.length / CHUNK) || 1;
    const mime = file.type || 'application/octet-stream';

    sendControl({
      type: 'file-start',
      transferId,
      name: file.name,
      size: file.size,
      mime,
      delivery,
    });

    const b64Parts: string[] = [];
    for (let i = 0; i < total; i++) {
      const slice = bytes.subarray(i * CHUNK, (i + 1) * CHUNK);
      let bin = '';
      for (let j = 0; j < slice.length; j++) bin += String.fromCharCode(slice[j]);
      const part = btoa(bin);
      b64Parts.push(part);
      sendControl({ type: 'file-chunk', transferId, index: i, total, dataBase64: part });
    }
    sendControl({ type: 'file-end', transferId });

    if (delivery === 'chat') {
      const timestamp = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      setChatLogs((prev) => [
        ...prev,
        {
          id: transferId,
          sender: 'Siz',
          isMe: true,
          timestamp,
          file: {
            name: file.name,
            size: file.size,
            mime,
            dataUrl: `data:${mime};base64,${b64Parts.join('')}`,
          },
        },
      ]);
      showToast(`Dosya sohbete yüklendi: ${file.name}`);
    } else {
      showToast(`Dosya doğrudan karşı bilgisayara gönderildi: ${file.name}`);
    }
  };

  // WebSocket bağlantısı + 20 sn Heartbeat + 2 sn Auto-Reconnect
  useEffect(() => {
    let closedByEffect = false;
    let reconnectTimer: number | null = null;
    let heartbeatTimer: number | null = null;

    const connectWs = () => {
      if (closedByEffect) return;
      const wsUrl = serverUrl.endsWith('/ws') ? serverUrl : `${serverUrl.replace(/\/$/, '')}/ws`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        if (!wasInSessionRef.current) setStatusText('Çevrimiçi · Bağlantıya hazır');
        // Sekme bazlı benzersiz ID (birden fazla tarayıcı sekmesi birbirinin soketini kesmesin)
        const savedId = isProSessionRef.current ? undefined : sessionStorage.getItem('aysdesk_web_id') || undefined;
        sendSignal({
          type: 'register',
          preferredId: savedId,
          displayName: nicknameRef.current.trim() || 'Web Tarayıcı',
          avatarDataUrl: avatarRef.current || undefined,
          platform: 'web',
        });
        if (heartbeatTimer) window.clearInterval(heartbeatTimer);
        pingSentAtRef.current = performance.now();
        sendSignal({ type: 'ping' });
        let idleTicks = 0;
        heartbeatTimer = window.setInterval(() => {
          idleTicks += 1;
          if (!wasInSessionRef.current && idleTicks % 4 !== 0) return;
          if (wsRef.current?.readyState === WebSocket.OPEN && pingSentAtRef.current === null) {
            pingSentAtRef.current = performance.now();
            sendSignal({ type: 'ping' });
          }
        }, 5_000);
      };

      ws.onclose = () => {
        setWsConnected(false);
        setPingMs(null);
        pingSentAtRef.current = null;
        pingSamplesRef.current = [];
        setPendingOutgoing(null);
        if (heartbeatTimer) {
          window.clearInterval(heartbeatTimer);
          heartbeatTimer = null;
        }
        if (!closedByEffect) {
          if (!wasInSessionRef.current) setStatusText('Sunucuya yeniden bağlanılıyor...');
          reconnectTimer = window.setTimeout(connectWs, 2000);
        }
      };

      ws.onmessage = async (event) => {
        const msg = JSON.parse(event.data) as SignalMessage;
        if (msg.type === 'ping') {
          sendSignal({ type: 'pong' });
          return;
        }
        if (msg.type === 'pong') {
          if (pingSentAtRef.current !== null) {
            const rtt = Math.max(1, Math.round(performance.now() - pingSentAtRef.current));
            pingSamplesRef.current = [...pingSamplesRef.current.slice(-4), rtt];
            const avg = Math.round(
              pingSamplesRef.current.reduce((a, b) => a + b, 0) / pingSamplesRef.current.length,
            );
            setPingMs(avg);
            pingSentAtRef.current = null;
          }
          return;
        }

        if (msg.type === 'registered') {
          myIdRef.current = msg.id;
          setMyId(msg.id);
          if (!isProSessionRef.current) {
            sessionStorage.setItem('aysdesk_web_id', msg.id);
          }
          if (msg.iceServers?.length) iceServersRef.current = msg.iceServers;
        } else if (msg.type === 'connection-history') {
          const list = Array.isArray(msg.entries) ? msg.entries : [];
          if (!isProSessionRef.current) {
            setConnectionHistory(list);
            try {
              localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 100)));
            } catch {
              // ignore
            }
          }
        } else if (msg.type === 'session-history-entry') {
          if (msg.entry.proUserId && msg.entry.callerAysId === myIdRef.current) {
            return;
          }
          if (!isProSessionRef.current) {
            setConnectionHistory((prev) => {
              const next = [msg.entry, ...prev.filter((x) => x.id !== msg.entry.id)].slice(0, 100);
              try {
                localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
              } catch {
                // ignore
              }
              return next;
            });
          }
        } else if (msg.type === 'error') {
          setPendingOutgoing(null);
          setPreChatLogs([]);
          setModalPassword('');
          setModalPasswordErr('');
          setErrorText(msg.message);
          setStatusText('Hazır');
        } else if (msg.type === 'session-pending') {
          setPendingOutgoing({
            targetId: msg.targetId,
            sessionId: msg.sessionId,
            targetName: msg.targetName,
            targetAvatar: msg.targetAvatar,
            targetHasPassword: msg.targetHasPassword,
            autoConnecting: Boolean(msg.passwordValid),
          });
        } else if (msg.type === 'password-result') {
          if (!msg.valid) {
            setModalPasswordErr(msg.message || 'Şifre hatalı.');
          }
        } else if (msg.type === 'pre-chat') {
          setPreChatLogs((prev) => [
            ...prev,
            {
              id: `${Date.now()}-${Math.random()}`,
              sender: msg.sender,
              isMe: false,
              text: msg.text,
              timestamp: msg.timestamp,
            },
          ]);
        } else if (msg.type === 'connect-cancel') {
          setIncoming((curr) => (curr && (!msg.sessionId || curr.sessionId === msg.sessionId) ? null : curr));
          setConfirmBlockReq(null);
          setPreChatLogs([]);
          showToast(msg.reason || 'Bağlantı isteği karşı tarafça iptal edildi.');
        } else if (msg.type === 'incoming-request') {
          if (blockedIdsRef.current.includes(msg.fromId)) {
            sendSignal({
              type: 'connect-response',
              sessionId: msg.sessionId,
              targetId: msg.fromId,
              accepted: false,
              reason: 'Bu cihaz tarafından engellendiniz.',
            });
            return;
          }
          setPreChatLogs([]);
          setIncoming({
            sessionId: msg.sessionId,
            fromId: msg.fromId,
            requesterName: msg.requesterName,
            requesterAvatar: msg.requesterAvatar,
            requesterIp: msg.requesterIp,
            passwordValid: msg.passwordValid,
          });
        } else if (msg.type === 'connect-response') {
          setPendingOutgoing(null);
          setModalPassword('');
          setModalPasswordErr('');
          if (!msg.accepted) {
            setPreChatLogs([]);
            setErrorText(msg.reason || 'Bağlantı isteği reddedildi.');
            setStatusText('Hazır');
            return;
          }
          setPreChatLogs((prevPre) => {
            if (prevPre.length > 0) setChatLogs((c) => [...c, ...prevPre]);
            return [];
          });
          const remoteId = msg.targetId || pendingTargetIdRef.current;
          if (!pendingIsProRef.current) {
            rememberDevice(remoteId, pendingPasswordRef.current);
          }
          sessionIdRef.current = msg.sessionId;
          peerIdRef.current = remoteId;
          wasInSessionRef.current = true;
          localDisconnectRef.current = false;
          setDisconnectAlert('');
          setCanUsePrivacy(Boolean(msg.authenticatedByPassword));
          setActivePeerId(remoteId);
          setSessionRole('viewer');
          setInSession(true);
          setStatusText('Görüntü akışı başlatılıyor...');

          const pc = createPeerConnection(remoteId, msg.sessionId);
          pc.addTransceiver('video', { direction: 'recvonly' });
          pc.addTransceiver('audio', { direction: 'recvonly' });
          const dc = pc.createDataChannel('aysdesk-control', { ordered: true });
          wireDataChannel(dc);
          const fdc = pc.createDataChannel('aysdesk-frames', { ordered: false, maxRetransmits: 0 });
          fdc.binaryType = 'arraybuffer';
          framesDcRef.current = fdc;
          fdc.onmessage = async (ev) => {
            if (ev.data instanceof ArrayBuffer || ev.data instanceof Blob) {
              const buf = ev.data instanceof ArrayBuffer ? ev.data : await ev.data.arrayBuffer();
              const assembled = frameAssemblerRef.current.push(buf);
              if (assembled) {
                const nextUrl = URL.createObjectURL(assembled);
                if (lastFrameObjUrlRef.current) URL.revokeObjectURL(lastFrameObjUrlRef.current);
                lastFrameObjUrlRef.current = nextUrl;
                setRemoteFrameUrl(nextUrl);
              }
            }
          };

          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          sendSignal({
            type: 'webrtc-offer',
            sessionId: msg.sessionId,
            targetId: remoteId,
            sdp: offer,
          });
        } else if (msg.type === 'webrtc-offer') {
          const pc = pcRef.current;
          if (!pc) return;
          await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp as RTCSessionDescriptionInit));
          await flushPendingIce(pc);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          sendSignal({
            type: 'webrtc-answer',
            sessionId: msg.sessionId,
            targetId: msg.targetId,
            sdp: answer,
          });
        } else if (msg.type === 'webrtc-answer') {
          const pc = pcRef.current;
          if (!pc) return;
          await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp as RTCSessionDescriptionInit));
          await flushPendingIce(pc);
        } else if (msg.type === 'webrtc-ice') {
          const pc = pcRef.current;
          if (pc && msg.candidate) {
            const cand = msg.candidate as RTCIceCandidateInit;
            if (pc.remoteDescription) {
              await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
            } else {
              pendingIceRef.current.push(cand);
            }
          }
        } else if (msg.type === 'relay-frame') {
          if (msg.sessionId === sessionIdRef.current && msg.dataBase64) {
            try {
              const bin = atob(msg.dataBase64);
              const bytes = new Uint8Array(bin.length);
              for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
              const blob = new Blob([bytes], { type: 'image/jpeg' });
              const nextUrl = URL.createObjectURL(blob);
              if (lastFrameObjUrlRef.current) URL.revokeObjectURL(lastFrameObjUrlRef.current);
              lastFrameObjUrlRef.current = nextUrl;
              setRemoteFrameUrl(nextUrl);
              sendControl({ type: 'frame-ack', seq: 0 });
              setStatusText('Bağlandı · Canlı Akış');
            } catch {
              // ignore
            }
          }
        } else if (msg.type === 'relay-control') {
          if (msg.sessionId === sessionIdRef.current && msg.event) {
            const evt = msg.event;
            if (evt.type === 'cursor-owner') {
              setCursorOwner(evt.owner);
            } else if (evt.type === 'cursor-blocked') {
              setCursorBlocked(evt.blocked);
            } else if (evt.type === 'screens-list') {
              setRemoteScreens(evt.screens);
              setActiveScreenIdx(evt.activeIndex);
            } else if (evt.type === 'chat') {
              setChatLogs((prev) => [
                ...prev,
                {
                  id: `${Date.now()}-${Math.random()}`,
                  sender: evt.sender,
                  isMe: false,
                  text: evt.text,
                  timestamp: evt.timestamp,
                },
              ]);
              if (!chatOpenRef.current) setUnreadChat((n) => n + 1);
            }
          }
        } else if (msg.type === 'session-end') {
          cleanupPeer(msg.reason || 'Karşı taraf bağlantıyı kapattı.');
          setStatusText('Çevrimiçi · Bağlantıya hazır');
        } else if (msg.type === 'reverse-request') {
          setReversePrompt({
            sessionId: msg.sessionId,
            requesterId: msg.requesterId || '',
            requesterName: msg.requesterName || 'Karşı Taraf',
          });
        } else if (msg.type === 'reverse-response') {
          if (!msg.accepted) {
            showToast(msg.reason || 'Bağlantıyı terse çevirme isteği reddedildi.');
          }
        } else if (msg.type === 'reverse-started') {
          setReversePrompt(null);
          cleanupPeer();
          if (myIdRef.current === msg.newCallerId) {
            sessionIdRef.current = msg.newSessionId;
            peerIdRef.current = msg.newCalleeId;
            wasInSessionRef.current = true;
            localDisconnectRef.current = false;
            setDisconnectAlert('');
            setActivePeerId(msg.newCalleeId);
            setSessionRole('viewer');
            setInSession(true);
            setStatusText('Bağlantı tersine çevrildi, görüntü bekleniyor...');

            const pc = createPeerConnection(msg.newCalleeId, msg.newSessionId);
            pc.addTransceiver('video', { direction: 'recvonly' });
            pc.addTransceiver('audio', { direction: 'recvonly' });
            const dc = pc.createDataChannel('aysdesk-control', { ordered: true });
            wireDataChannel(dc);
            const fdc = pc.createDataChannel('aysdesk-frames', { ordered: false, maxRetransmits: 0 });
            fdc.binaryType = 'arraybuffer';
            framesDcRef.current = fdc;
            fdc.onmessage = async (ev) => {
              if (ev.data instanceof ArrayBuffer || ev.data instanceof Blob) {
                const buf = ev.data instanceof ArrayBuffer ? ev.data : await ev.data.arrayBuffer();
                const assembled = frameAssemblerRef.current.push(buf);
                if (assembled) {
                  const nextUrl = URL.createObjectURL(assembled);
                  if (lastFrameObjUrlRef.current) URL.revokeObjectURL(lastFrameObjUrlRef.current);
                  lastFrameObjUrlRef.current = nextUrl;
                  setRemoteFrameUrl(nextUrl);
                }
              }
            };
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            sendSignal({
              type: 'webrtc-offer',
              sessionId: msg.newSessionId,
              targetId: msg.newCalleeId,
              sdp: offer,
            });
          } else if (myIdRef.current === msg.newCalleeId) {
            try {
              const stream = await navigator.mediaDevices.getDisplayMedia({
                video: { frameRate: { ideal: 30, max: 60 } },
                audio: false,
              });
              localStreamRef.current = stream;
              sessionIdRef.current = msg.newSessionId;
              peerIdRef.current = msg.newCallerId;
              wasInSessionRef.current = true;
              localDisconnectRef.current = false;
              setActivePeerId(msg.newCallerId);
              setSessionRole('host');
              setInSession(true);

              const pc = createPeerConnection(msg.newCallerId, msg.newSessionId);
              stream.getTracks().forEach((track) => pc.addTrack(track, stream));
              pc.ondatachannel = (ev) => wireDataChannel(ev.channel);
              stream.getVideoTracks()[0].onended = () => handleDisconnect();
              setStatusText('Bağlantı tersine çevrildi · Ekranınız paylaşılıyor');
            } catch {
              setErrorText('Ekran paylaşım izni verilmedi.');
              sendSignal({
                type: 'session-end',
                sessionId: msg.newSessionId,
                targetId: msg.newCallerId,
                reason: 'Ekran paylaşım izni verilmedi.',
              });
            }
          }
        }
      };
    };

    connectWs();

    return () => {
      closedByEffect = true;
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (heartbeatTimer) window.clearInterval(heartbeatTimer);
      cleanupPeer();
      wsRef.current?.close();
    };
  }, [serverUrl]);

  const initiateConnect = (idInput: string, passInput?: string, forcePro?: boolean) => {
    const useProAuth = Boolean(forcePro || isProSessionRef.current);
    pendingIsProRef.current = useProAuth;
    setErrorText('');
    const clean = idInput.replace(/\D/g, '');
    if (clean.length !== 9) {
      setErrorText('Lütfen 9 haneli geçerli bir AysDesk ID girin.');
      return;
    }
    const browserLabel = /Edg\//.test(navigator.userAgent)
      ? 'Edge Web'
      : /Firefox\//.test(navigator.userAgent)
        ? 'Firefox Web'
        : /Safari\//.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent)
          ? 'Safari Mobil'
          : /Chrome\//.test(navigator.userAgent)
            ? 'Chrome Web'
            : 'AysDesk Web';

    setTargetId(formatAysId(clean));
    pendingTargetIdRef.current = clean;
    pendingPasswordRef.current = passInput || '';
    setPreChatLogs([]);
    setModalPassword('');
    setModalPasswordErr('');
    setPendingOutgoing({
      targetId: clean,
      sessionId: '',
      targetName: formatAysId(clean),
      targetHasPassword: false,
      autoConnecting: Boolean(passInput),
    });
    setStatusText(
      passInput
        ? `${formatAysId(clean)} cihazına bağlanılıyor...`
        : `${formatAysId(clean)} cihazının onayı bekleniyor...`,
    );
    let proToken: string | undefined;
    if (useProAuth) {
      try {
        const rawPro = localStorage.getItem('aysdesk_pro_session_v1');
        if (rawPro) proToken = (JSON.parse(rawPro) as { token?: string })?.token;
      } catch {
        // ignore
      }
    }
    sendSignal({
      type: 'connect-request',
      targetId: clean,
      requesterName: nickname.trim() || browserLabel,
      requesterAvatar: avatarDataUrl || undefined,
      password: passInput || undefined,
      proToken,
    });
  };

  const handleSubmitModalPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingOutgoing?.sessionId || !modalPassword) return;
    setModalPasswordErr('');
    pendingPasswordRef.current = modalPassword;
    sendSignal({
      type: 'submit-password',
      sessionId: pendingOutgoing.sessionId,
      targetId: pendingOutgoing.targetId,
      password: modalPassword,
    });
  };

  const sendPreChat = (e: React.FormEvent, sessionId: string, toId: string) => {
    e.preventDefault();
    const text = preChatInput.trim();
    if (!text || !sessionId) return;
    const timestamp = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    setPreChatLogs((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, sender: 'Siz', isMe: true, text, timestamp },
    ]);
    sendSignal({
      type: 'pre-chat',
      sessionId,
      targetId: toId,
      sender: nickname.trim() || 'Web Tarayıcı',
      text,
      timestamp,
    });
    setPreChatInput('');
  };

  const handleCancelOutgoing = () => {
    if (!pendingOutgoing) return;
    sendSignal({
      type: 'connect-cancel',
      targetId: pendingOutgoing.targetId,
      sessionId: pendingOutgoing.sessionId || undefined,
      reason: 'İstek gönderen kişi bağlantıyı iptal etti.',
    });
    setPendingOutgoing(null);
    setPreChatLogs([]);
    setModalPassword('');
    setModalPasswordErr('');
    pendingTargetIdRef.current = '';
    setStatusText('Çevrimiçi · Bağlantıya hazır');
  };

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    initiateConnect(targetId, password);
  };

  const acceptIncoming = async () => {
    if (!incoming) return;
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: perms.audio,
      });
      localStreamRef.current = stream;
      sessionIdRef.current = incoming.sessionId;
      peerIdRef.current = incoming.fromId;
      wasInSessionRef.current = true;
      localDisconnectRef.current = false;
      setActivePeerId(incoming.fromId);
      setSessionRole('host');
      setInSession(true);

      const pc = createPeerConnection(incoming.fromId, incoming.sessionId);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      pc.ondatachannel = (ev) => wireDataChannel(ev.channel);

      stream.getVideoTracks()[0].onended = () => handleDisconnect();

      sendSignal({
        type: 'connect-response',
        sessionId: incoming.sessionId,
        targetId: incoming.fromId,
        accepted: true,
        permissions: perms,
      });
      setIncoming(null);
      setStatusText('Ekranınız paylaşılıyor');
    } catch {
      sendSignal({
        type: 'connect-response',
        sessionId: incoming.sessionId,
        targetId: incoming.fromId,
        accepted: false,
        reason: 'Ekran paylaşım izni verilmedi.',
      });
      setIncoming(null);
    }
  };

  const rejectIncoming = () => {
    if (!incoming) return;
    sendSignal({
      type: 'connect-response',
      sessionId: incoming.sessionId,
      targetId: incoming.fromId,
      accepted: false,
      reason: 'Kullanıcı isteği reddetti.',
    });
    setIncoming(null);
  };

  const handleDisconnect = () => {
    localDisconnectRef.current = true;
    if (sessionIdRef.current) {
      sendSignal({
        type: 'session-end',
        sessionId: sessionIdRef.current,
        targetId: peerIdRef.current,
        reason: 'Karşı taraf bağlantıyı kapattı.',
      });
    }
    cleanupPeer();
    setStatusText('Çevrimiçi · Bağlantıya hazır');
  };

  const toggleFullscreen = async () => {
    if (isFullscreen) {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
      setToolbarHidden(false);
      return;
    }
    setIsFullscreen(true);
    try {
      if (stageRef.current?.requestFullscreen) await stageRef.current.requestFullscreen();
    } catch {
      // iOS Safari fallback
    }
  };

  const switchRemoteScreen = (index: number) => {
    setActiveScreenIdx(index);
    sendControl({ type: 'switch-screen', index });
  };

  const getNormalizedPoint = (el: HTMLElement, clientX: number, clientY: number) => {
    // Tauri native karelerde <img> boyutunu, WebRTC streamde <video> boyutunu kullan (farklı çözünürlüklerde imleç kaymasını önler)
    if (remoteFrameUrl && imgRef.current) {
      const img = imgRef.current;
      const rect = img.getBoundingClientRect();
      const fw = img.naturalWidth || remoteFrameDims.w;
      const fh = img.naturalHeight || remoteFrameDims.h;
      return normalizeVideoPointer(clientX, clientY, rect, fw, fh);
    }
    const vid = videoRef.current || (el as HTMLVideoElement);
    const rect = vid.getBoundingClientRect();
    return normalizeVideoPointer(clientX, clientY, rect, vid.videoWidth || 0, vid.videoHeight || 0);
  };

  const getNormalizedCoords = (e: React.MouseEvent<HTMLElement>) =>
    getNormalizedPoint(e.currentTarget, e.clientX, e.clientY);

  // Dokunmatik: Tek dokunuş=Sol Tık, Sürükle=İmleç, Uzun Basma=Sağ Tık, 2 Parmak Pinch=Zoom, 2 Parmak Kaydır=Pan/Scroll
  const handleTouchStart = (e: React.TouchEvent<HTMLVideoElement>) => {
    e.preventDefault();
    const st = touchStateRef.current;
    if (st.longPressTimer) {
      window.clearTimeout(st.longPressTimer);
      st.longPressTimer = null;
    }
    if (e.touches.length === 2) {
      const [t0, t1] = [e.touches[0], e.touches[1]];
      st.pinchStartDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      st.pinchStartZoom = zoomRef.current;
      st.twoFingerMidX = (t0.clientX + t1.clientX) / 2;
      st.twoFingerMidY = (t0.clientY + t1.clientY) / 2;
      st.twoFingerMoved = false;
      return;
    }
    if (e.touches.length === 1) {
      const t = e.touches[0];
      st.startX = t.clientX;
      st.startY = t.clientY;
      st.moved = false;
      st.longPressed = false;
      const { x, y } = getNormalizedPoint(e.currentTarget, t.clientX, t.clientY);
      sendControl({ type: 'mouse-move', x, y });
      st.longPressTimer = window.setTimeout(() => {
        if (!st.moved) {
          st.longPressed = true;
          sendControl({ type: 'mouse-down', button: 'right', x, y });
          sendControl({ type: 'mouse-up', button: 'right', x, y });
          showToast('Sağ tık gönderildi');
        }
      }, 500);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLVideoElement>) => {
    e.preventDefault();
    const st = touchStateRef.current;
    if (e.touches.length === 2 && st.pinchStartDist && st.twoFingerMidX !== null && st.twoFingerMidY !== null) {
      const [t0, t1] = [e.touches[0], e.touches[1]];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const midX = (t0.clientX + t1.clientX) / 2;
      const midY = (t0.clientY + t1.clientY) / 2;

      // Pinch-to-Zoom
      if (Math.abs(dist - st.pinchStartDist) > 10) {
        st.twoFingerMoved = true;
        const nextZoom = Math.max(1, Math.min(3.5, st.pinchStartZoom * (dist / st.pinchStartDist)));
        setZoom(Number(nextZoom.toFixed(2)));
      }

      const dx = midX - st.twoFingerMidX;
      const dy = midY - st.twoFingerMidY;

      if (zoomRef.current > 1.05) {
        // Zoomlu iken 2 parmakla ekran içinde Pan
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
          st.twoFingerMoved = true;
          setPan((p) => ({
            x: Math.max(-400, Math.min(400, p.x + dx)),
            y: Math.max(-300, Math.min(300, p.y + dy)),
          }));
        }
      } else if (Math.abs(dy) > 8) {
        // 1x'te 2 parmakla kaydırma -> Fare tekerleği
        st.twoFingerMoved = true;
        sendControl({ type: 'mouse-wheel', deltaX: 0, deltaY: -dy * 2 });
      }
      st.twoFingerMidX = midX;
      st.twoFingerMidY = midY;
      return;
    }
    if (e.touches.length === 1) {
      const t = e.touches[0];
      if (Math.hypot(t.clientX - st.startX, t.clientY - st.startY) > 8) {
        st.moved = true;
        if (st.longPressTimer) {
          window.clearTimeout(st.longPressTimer);
          st.longPressTimer = null;
        }
      }
      const { x, y } = getNormalizedPoint(e.currentTarget, t.clientX, t.clientY);
      sendControl({ type: 'mouse-move', x, y });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLVideoElement>) => {
    e.preventDefault();
    const st = touchStateRef.current;
    if (st.longPressTimer) {
      window.clearTimeout(st.longPressTimer);
      st.longPressTimer = null;
    }
    if (st.pinchStartDist !== null && e.touches.length === 0) {
      if (!st.twoFingerMoved && e.changedTouches[0]) {
        const { x, y } = getNormalizedPoint(
          e.currentTarget,
          e.changedTouches[0].clientX,
          e.changedTouches[0].clientY,
        );
        sendControl({ type: 'mouse-down', button: 'right', x, y });
        sendControl({ type: 'mouse-up', button: 'right', x, y });
      }
      st.pinchStartDist = null;
      st.twoFingerMidX = null;
      st.twoFingerMidY = null;
      return;
    }
    if (!st.moved && !st.longPressed && e.changedTouches[0]) {
      const t = e.changedTouches[0];
      const { x, y } = getNormalizedPoint(e.currentTarget, t.clientX, t.clientY);
      sendControl({ type: 'mouse-down', button: 'left', x, y });
      sendControl({ type: 'mouse-up', button: 'left', x, y });
    }
  };

  const buttonName = (b: number): 'left' | 'middle' | 'right' =>
    b === 2 ? 'right' : b === 1 ? 'middle' : 'left';

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const timestamp = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    setChatLogs((prev) => [
      ...prev,
      { id: `${Date.now()}`, sender: 'Siz', isMe: true, text: chatInput.trim(), timestamp },
    ]);
    sendControl({
      type: 'chat',
      sender: `ID ${formatAysId(myIdRef.current)}`,
      text: chatInput.trim(),
      timestamp,
    });
    setChatInput('');
  };

  const saveEditDeviceModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDeviceModal) return;
    const cleanId = editDeviceModal.id.replace(/\D/g, '');
    if (cleanId.length !== 9) return;
    const folderName = editDeviceModal.folder.trim() || 'Genel';
    if (editDeviceModal.favorite && !folders.includes(folderName)) {
      persistFolders([...folders, folderName]);
    }
    const existing = savedDevices.find((d) => d.id === cleanId);
    const entry: SavedDevice = {
      id: cleanId,
      alias: editDeviceModal.alias.trim() || `Cihaz ${cleanId.slice(-4)}`,
      password: editDeviceModal.password,
      favorite: editDeviceModal.favorite,
      folder: editDeviceModal.favorite ? folderName : existing?.folder,
      lastConnectedAt: existing?.lastConnectedAt || new Date().toISOString(),
    };
    const next = [entry, ...savedDevices.filter((d) => d.id !== cleanId)];
    persistDevices(next);
    setEditDeviceModal(null);
  };

  const toggleFavorite = (id: string) => {
    const target = savedDevices.find((d) => d.id === id);
    const nextFav = !target?.favorite;
    persistDevices(
      savedDevices.map((d) =>
        d.id === id
          ? { ...d, favorite: nextFav, folder: nextFav ? d.folder || 'Genel' : d.folder }
          : d,
      ),
    );
    if (nextFav && deviceTab === 'recent') {
      showToast(`Listeme eklendi (${target?.folder || 'Genel'})`);
    }
  };

  const removeSavedDevice = (id: string) => {
    persistDevices(savedDevices.filter((d) => d.id !== id));
  };

  const allFolders = Array.from(
    new Set([
      ...folders,
      ...savedDevices.filter((d) => d.favorite && d.folder).map((d) => d.folder as string),
    ]),
  );
  const favoriteDevices = savedDevices
    .filter((d) => d.favorite)
    .sort((a, b) => a.alias.localeCompare(b.alias, 'tr'));
  const visibleFavorites =
    selectedFolder === 'ALL'
      ? favoriteDevices
      : favoriteDevices.filter((d) => (d.folder || 'Genel') === selectedFolder);
  const recentDevices = [...savedDevices].sort((a, b) =>
    b.lastConnectedAt.localeCompare(a.lastConnectedAt),
  );
  const activeList = deviceTab === 'favorites' ? visibleFavorites : recentDevices;

  const copyId = () => {
    if (!myId) return;
    navigator.clipboard.writeText(formatAysId(myId));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Aktif oturum görünümü (Viewer — Yatay & Zoom & Mobil Tam Ekran)
  if (inSession && sessionRole === 'viewer') {
    return (
      <div
        ref={stageRef}
        className={`overflow-hidden bg-[#0D0D10] border border-white/10 flex flex-col ${
          isFullscreen
            ? 'fixed inset-0 z-[100] w-screen h-[100dvh] rounded-none border-0'
            : 'relative rounded-lg'
        }`}
      >
        <input
          ref={mobileKeyInputRef}
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          onInput={(e) => {
            const val = e.currentTarget.value;
            for (const ch of val) {
              sendControl({ type: 'key-down', key: ch, code: '' });
              sendControl({ type: 'key-up', key: ch, code: '' });
            }
            e.currentTarget.value = '';
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' || e.key === 'Enter' || e.key === 'Tab' || e.key === 'Escape') {
              e.preventDefault();
              sendControl({ type: 'key-down', key: e.key, code: e.code });
              sendControl({ type: 'key-up', key: e.key, code: e.code });
            }
          }}
          className="fixed -top-40 left-0 opacity-0 w-1 h-1 pointer-events-none"
        />

        {/* Gizli üst bar durumunda minik açma hapı (yatay modda %100 ekran!) */}
        {toolbarHidden ? (
          <button
            onClick={() => setToolbarHidden(false)}
            className="absolute top-2 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1 rounded-lg bg-[#1F2328] border border-white/15 px-3.5 py-1.5 text-[14px] font-medium text-white"
          >
            <ChevronDown className="w-3.5 h-3.5" /> Kontroller
          </button>
        ) : (
          <div className="relative flex items-center justify-between px-3 sm:px-5 py-2 sm:py-2.5 bg-[#1F2328] text-white border-b border-white/10 gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="h-2 w-2 rounded-full bg-[var(--success)] shrink-0" />
              <span className="text-[14px] font-medium tabular-nums truncate">
                {formatAysId(activePeerId)}
              </span>
              {remoteScreens.length > 1 && (
                <div className="hidden sm:flex items-center gap-1 bg-white/10 rounded-lg p-0.5">
                  {remoteScreens.map((sc) => (
                    <button
                      key={sc.id}
                      onClick={() => switchRemoteScreen(sc.index)}
                      className={`px-2.5 py-1 rounded-md text-[14px] transition whitespace-nowrap ${
                        activeScreenIdx === sc.index ? 'bg-white text-black font-semibold' : 'text-white/75'
                      }`}
                    >
                      Ekran {sc.index + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* MOBİL: Kaydırmasız 3 net buton (Klavye, Araçlar ⋯, Kapat) */}
            <div className="flex sm:hidden items-center gap-1.5 shrink-0">
              <button
                onClick={() => mobileKeyInputRef.current?.focus()}
                title="Klavye"
                className="flex items-center justify-center rounded-lg bg-white/12 active:bg-white/25 px-3 py-1.5 text-[14px] font-medium"
              >
                <Keyboard className="w-4 h-4" />
              </button>
              <button
                onClick={() => setMobileMenuOpen((v) => !v)}
                className={`relative flex items-center gap-1 rounded-lg px-3 py-1.5 text-[14px] font-medium ${
                  mobileMenuOpen ? 'bg-[var(--accent)] text-white' : 'bg-white/12 active:bg-white/25'
                }`}
              >
                <MoreHorizontal className="w-4 h-4" />
                <span>Araçlar</span>
                {unreadChat > 0 && (
                  <span className="inline-flex items-center justify-center h-5 min-w-5 px-1 rounded bg-[var(--danger)] text-[14px] font-semibold">
                    {unreadChat}
                  </span>
                )}
              </button>
              <button
                onClick={handleDisconnect}
                className="flex items-center justify-center rounded-lg bg-[var(--danger)] px-3 py-1.5 text-[14px] font-medium text-white"
              >
                <PhoneOff className="w-4 h-4" />
              </button>
            </div>

            {/* MASAÜSTÜ: Tüm kontroller yan yana */}
            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
              <div className="flex items-center gap-0.5 rounded-lg bg-white/10 p-0.5">
                <button
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                  title="Uzaklaştır"
                  className="rounded-md p-1.5 hover:bg-white/15"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className="px-1.5 text-[14px] font-mono tabular-nums"
                >
                  {zoom.toFixed(1)}x
                </button>
                <button
                  onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))))}
                  title="Yakınlaştır"
                  className="rounded-md p-1.5 hover:bg-white/15"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
              <label className="cursor-pointer flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-[14px] font-medium whitespace-nowrap">
                <FileUp className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Dosya</span>
                <input
                  type="file"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      sendFile(f, 'chat');
                      setChatOpen(true);
                    }
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
              <button
                disabled={!canUsePrivacy}
                onClick={() => {
                  if (!canUsePrivacy) return;
                  const next = !privacyEnabled;
                  setPrivacyEnabled(next);
                  sendControl({ type: 'privacy-toggle', enabled: next });
                }}
                title={
                  canUsePrivacy
                    ? 'Gizlilik Modu (Karşı monitörü karartır)'
                    : 'Gizlilik modu yalnızca gözetimsiz şifreyle bağlanıldığında aktiftir'
                }
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[14px] font-medium whitespace-nowrap disabled:opacity-35 disabled:cursor-not-allowed ${
                  privacyEnabled ? 'bg-[var(--accent)] text-white' : 'bg-white/10 hover:bg-white/20'
                }`}
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Gizlilik</span>
              </button>
              <button
                onClick={() => setChatOpen((v) => !v)}
                className="relative flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-[14px] font-medium whitespace-nowrap"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Sohbet</span>
                {unreadChat > 0 && (
                  <span className="inline-flex items-center justify-center h-5 min-w-5 px-1 rounded bg-[var(--accent)] text-[14px] font-semibold">
                    {unreadChat}
                  </span>
                )}
              </button>
              {!pendingIsProRef.current && (
                <button
                  type="button"
                  onClick={() => {
                    if (!sessionIdRef.current) return;
                    sendSignal({ type: 'reverse-request', sessionId: sessionIdRef.current });
                    showToast('Bağlantıyı terse çevirme isteği gönderildi.');
                  }}
                  title="Bağlantıyı Terse Çevir"
                  className="flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-[14px] whitespace-nowrap"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Terse Çevir</span>
                </button>
              )}
              <button
                onClick={toggleFullscreen}
                title={isFullscreen ? 'Tam Ekrandan Çık' : 'Tam Ekran'}
                className="flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-[14px] font-medium whitespace-nowrap"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                <span className="hidden md:inline">{isFullscreen ? 'Çık' : 'Tam Ekran'}</span>
              </button>
              <button
                onClick={() => setToolbarHidden(true)}
                title="Çubuğu Gizle"
                className="flex items-center rounded-lg bg-white/10 hover:bg-white/20 p-1.5"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleDisconnect}
                className="flex items-center gap-1 rounded-lg bg-[var(--danger)] px-3 py-1.5 text-[14px] font-medium text-white whitespace-nowrap"
              >
                <PhoneOff className="w-3.5 h-3.5" />
                <span>Kapat</span>
              </button>
            </div>
          </div>
        )}

        {/* MOBİL ARAÇLAR MENÜSÜ */}
        {mobileMenuOpen && !toolbarHidden && (
          <div className="sm:hidden absolute right-2 top-12 z-50 w-64 rounded-lg bg-[#1F2328] border border-white/15 p-3 space-y-2.5 text-white">
            <div className="flex items-center justify-between rounded-lg bg-white/[0.07] px-2.5 py-1.5">
              <span className="text-[14px] text-white/75">Yakınlaştırma</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                  className="rounded-lg bg-white/10 p-1.5"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
                  className="px-2 text-[14px] font-mono"
                >
                  {zoom.toFixed(1)}x
                </button>
                <button
                  onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))))}
                  className="rounded-lg bg-white/10 p-1.5"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {remoteScreens.length > 1 && (
              <div className="grid grid-cols-2 gap-1.5">
                {remoteScreens.map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => { switchRemoteScreen(sc.index); setMobileMenuOpen(false); }}
                    className={`rounded-lg py-2 text-[14px] font-medium ${
                      activeScreenIdx === sc.index ? 'bg-[var(--accent)] text-white' : 'bg-white/[0.08] text-white/80'
                    }`}
                  >
                    Ekran {sc.index + 1}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-1.5 text-[14px]">
              <button
                onClick={() => { toggleFullscreen(); setMobileMenuOpen(false); }}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-white/[0.08] py-2.5 font-medium"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                {isFullscreen ? 'Çık' : 'Tam Ekran'}
              </button>
              <button
                onClick={() => { setToolbarHidden(true); setMobileMenuOpen(false); }}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-white/[0.08] py-2.5 font-medium"
              >
                <ChevronUp className="w-3.5 h-3.5" /> Barı Gizle
              </button>
              <button
                onClick={() => { setChatOpen(true); setMobileMenuOpen(false); }}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-white/[0.08] py-2.5 font-medium"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Sohbet {unreadChat > 0 ? `(${unreadChat})` : ''}
              </button>
              <label className="cursor-pointer flex items-center justify-center gap-1.5 rounded-lg bg-white/[0.08] py-2.5 font-medium">
                <FileUp className="w-3.5 h-3.5" /> Dosya
                <input
                  type="file"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) { sendFile(f, 'chat'); setChatOpen(true); }
                    setMobileMenuOpen(false);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </label>
              <button
                onClick={() => {
                  sendControl({ type: 'mouse-down', button: 'right', x: 0.5, y: 0.5 });
                  sendControl({ type: 'mouse-up', button: 'right', x: 0.5, y: 0.5 });
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-white/[0.08] py-2.5 font-medium"
              >
                <MousePointerClick className="w-3.5 h-3.5" /> Sağ Tık
              </button>
              <button
                disabled={!canUsePrivacy}
                onClick={() => {
                  if (!canUsePrivacy) return;
                  const next = !privacyEnabled;
                  setPrivacyEnabled(next);
                  sendControl({ type: 'privacy-toggle', enabled: next });
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 font-medium disabled:opacity-35 ${
                  privacyEnabled ? 'bg-[var(--accent)] text-white' : 'bg-white/[0.08]'
                }`}
              >
                <EyeOff className="w-3.5 h-3.5" /> Gizlilik
              </button>
            </div>
          </div>
        )}

        {/* Canlı Uzak Ekran */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFile(true);
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingFile(false);
            const f = e.dataTransfer.files?.[0];
            if (f) sendFile(f, 'direct');
          }}
          className={`relative flex-1 flex items-center justify-center bg-black overflow-hidden ${
            isFullscreen ? 'h-full' : 'h-[72vh] min-h-[360px]'
          }`}
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            tabIndex={0}
            style={{
              touchAction: 'none',
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              transformOrigin: 'center center',
              cursor: cursorOwner === 'host' || cursorBlocked ? BLOCKED_CURSOR_CSS : 'default',
            }}
            onContextMenu={(e) => e.preventDefault()}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseMove={(e) => {
              if (cursorOwner === 'host') return;
              const now = performance.now();
              if (now - lastMouseMoveSentRef.current < 8) return;
              lastMouseMoveSentRef.current = now;
              const { x, y } = getNormalizedCoords(e);
              sendControl({ type: 'mouse-move', x, y });
            }}
            onMouseDown={(e) => {
              e.currentTarget.focus();
              if (cursorOwner === 'host') setCursorOwner('remote');
              const { x, y } = getNormalizedCoords(e);
              sendControl({ type: 'mouse-down', button: buttonName(e.button), x, y });
            }}
            onMouseUp={(e) => {
              const { x, y } = getNormalizedCoords(e);
              sendControl({ type: 'mouse-up', button: buttonName(e.button), x, y });
            }}
            onWheel={(e) => {
              const { x, y } = getNormalizedCoords(e);
              sendControl({ type: 'mouse-wheel', deltaX: e.deltaX, deltaY: e.deltaY, x, y });
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && document.fullscreenElement) return;
              e.preventDefault();
              sendControl({
                type: 'key-down',
                key: e.key,
                code: e.code,
                ctrl: e.ctrlKey,
                alt: e.altKey,
                shift: e.shiftKey,
                meta: e.metaKey,
              });
            }}
            onKeyUp={(e) => {
              if (e.key === 'Escape' && document.fullscreenElement) return;
              e.preventDefault();
              sendControl({ type: 'key-up', key: e.key, code: e.code });
            }}
            className="w-full h-full object-contain focus:outline-none transition-transform duration-75"
          />

          {remoteFrameUrl && (
            <img
              ref={imgRef}
              src={remoteFrameUrl}
              alt="Uzak Ekran"
              draggable={false}
              onLoad={(e) => {
                const iw = e.currentTarget.naturalWidth;
                const ih = e.currentTarget.naturalHeight;
                if (iw && ih && (iw !== remoteFrameDims.w || ih !== remoteFrameDims.h)) {
                  setRemoteFrameDims({ w: iw, h: ih });
                }
              }}
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: 'center center',
              }}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none transition-transform duration-75"
            />
          )}

          {!remoteStream && !remoteFrameUrl && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-white/70 gap-3">
              <div className="h-8 w-8 rounded-full border-2 border-white/20 border-t-[var(--accent)] animate-spin" />
              <span className="text-[14px] font-medium">{statusText}</span>
            </div>
          )}

          {isDraggingFile && (
            <div className="absolute inset-4 rounded-lg border-2 border-dashed border-[var(--accent)] bg-[#1F2328]/90 flex items-center justify-center pointer-events-none">
              <span className="text-[14px] font-semibold text-white">
                Dosyayı bırakın — doğrudan karşı bilgisayara gönderilecek
              </span>
            </div>
          )}

          {toastText && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-lg bg-[#1F2328] border border-white/15 text-white px-4 py-2 text-[14px] font-medium">
              {toastText}
            </div>
          )}

          {/* Sohbet Çekmecesi */}
          {chatOpen && (
            <div className="absolute right-2 sm:right-4 top-2 sm:top-4 bottom-2 sm:bottom-4 left-2 sm:left-auto sm:w-80 rounded-lg bg-[#1F2328] border border-white/15 flex flex-col overflow-hidden text-white z-40">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <span className="text-[14px] font-semibold text-white">Sohbet &amp; Dosyalar</span>
                <button onClick={() => setChatOpen(false)} className="text-white/60 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-[14px]">
                {chatLogs.length === 0 && (
                  <p className="text-[14px] text-white/55 text-center mt-8">Mesaj yazın veya dosya yükleyin.</p>
                )}
                {chatLogs.map((c) => (
                  <div key={c.id} className={`flex flex-col ${c.isMe ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-1.5 text-[14px] text-white/55 mb-1 px-1">
                      <span className="font-medium">{c.sender}</span>
                      <span>·</span>
                      <span>{c.timestamp}</span>
                    </div>
                    <div
                      className={`max-w-[88%] px-3.5 py-2.5 rounded-lg ${
                        c.isMe
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[#2C2C35] text-[#F5F5F7]'
                      }`}
                    >
                      {c.text && <p className="text-[14px] leading-snug break-words">{c.text}</p>}
                      {c.file && (
                        <div className="mt-1 flex items-center justify-between gap-2 rounded-lg bg-black/25 p-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-4 h-4 text-white shrink-0" />
                            <div className="min-w-0">
                              <div className="text-[14px] font-medium truncate text-white">{c.file.name}</div>
                              <div className="text-[14px] text-white/75">{formatBytes(c.file.size)}</div>
                            </div>
                          </div>
                          <a
                            href={c.file.dataUrl}
                            download={c.file.name}
                            className="inline-flex items-center gap-1 rounded-lg bg-white text-[#1A1A1A] hover:bg-white/90 px-2.5 py-1 text-[14px] font-semibold shrink-0 transition"
                          >
                            <Download className="w-3.5 h-3.5" /> İndir
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={sendChat} className="p-2.5 border-t border-white/10 flex items-center gap-1.5 bg-black/25">
                <label className="cursor-pointer rounded-lg bg-white/10 hover:bg-white/20 p-2 text-white/80 hover:text-white transition">
                  <Paperclip className="w-4 h-4" />
                  <input
                    type="file"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) sendFile(f, 'chat');
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </label>
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Mesaj yazın..."
                  className="flex-1 rounded-lg bg-white/10 border border-white/10 text-white placeholder:text-white/45 px-3 py-2 text-[14px] focus:outline-none focus:border-[var(--accent)]"
                />
                <button type="submit" className="rounded-lg bg-[var(--accent)] text-white px-3 py-2 hover:bg-[var(--accent-hover)]">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Merkez Tek Sütun (max 480px) */}
      <section className="ds-section" style={{ paddingTop: 'var(--space-48)', paddingBottom: 'var(--space-48)' }}>
        <div className="ds-container">
          {disconnectAlert && (
            <div
              role="alert"
              style={{
                maxWidth: '480px',
                margin: '0 auto var(--space-24) auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                border: '1px solid var(--danger)',
                borderRadius: 'var(--radius)',
                padding: '12px 16px',
                backgroundColor: 'var(--bg)',
                color: 'var(--danger)',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <PhoneOff size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{disconnectAlert}</span>
              </div>
              <button
                type="button"
                aria-label="Uyarıyı kapat"
                onClick={() => setDisconnectAlert('')}
                className="ds-icon-btn"
                style={{ width: '36px', height: '36px', border: 0 }}
              >
                <X size={16} />
              </button>
            </div>
          )}
          <div style={{ maxWidth: '480px', margin: '0 auto' }}>
            <div style={{ marginBottom: 'var(--space-24)' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  color: 'var(--text-muted)',
                  marginBottom: 'var(--space-12)',
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: wsConnected ? 'var(--success)' : 'var(--text-muted)',
                  }}
                />
                <span>{statusText}</span>
              </div>
              <h1 className="ds-h1">Saniyeler içinde bağlanın</h1>
              <p className="ds-muted" style={{ marginTop: 'var(--space-8)' }}>
                Kurulum gerekmeden tarayıcıdan uzak bilgisayara bağlanın veya kendi oturum kodunuzu paylaşın.
              </p>
            </div>

            {/* Tek Beyaz Kart — Bölümler 1px Çizgiyle Ayrılır */}
            <div className="ds-card">
              {/* 1. Oturum Adresi */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    fontSize: '14px',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span>Bu oturumun adresi</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Wifi size={15} strokeWidth={1.75} style={{ color: wsConnected ? 'var(--success)' : 'var(--text-muted)' }} aria-hidden="true" />
                    <span>
                      {!wsConnected
                        ? 'Bağlanıyor'
                        : pingMs !== null
                          ? `Hazır (${pingMs} ms)`
                          : 'Hazır'}
                    </span>
                  </span>
                </div>

                <div
                  style={{
                    marginTop: 'var(--space-12)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      fontSize: '32px',
                      lineHeight: 1.15,
                      fontWeight: 600,
                      letterSpacing: '-0.02em',
                      fontVariantNumeric: 'tabular-nums',
                      color: 'var(--text)',
                    }}
                  >
                    {myId ? formatAysId(myId) : '--- --- ---'}
                  </div>
                  <button
                    type="button"
                    onClick={copyId}
                    disabled={!myId}
                    className="ds-btn ds-btn-secondary"
                    style={{ height: '40px', padding: '0 14px', fontSize: '14px' }}
                  >
                    {copied ? <Check size={16} style={{ color: 'var(--success)' }} /> : <Copy size={16} />}
                    <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
                  </button>
                </div>

                <div
                  style={{
                    marginTop: 'var(--space-12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '14px',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck size={16} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                    <span>WebRTC (DTLS) şifreli oturum</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(true)}
                    className="ds-link ds-link-compact"
                    style={{ border: 0, background: 'transparent', cursor: 'pointer' }}
                  >
                    <Settings size={15} aria-hidden="true" />
                    <span>Ayarlar</span>
                  </button>
                </div>
              </div>

              <hr className="ds-divider" style={{ margin: 'var(--space-8) 0' }} />

              {/* 2. Uzak Bilgisayara Bağlan */}
              <form
                onSubmit={handleConnect}
                style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-12)' }}
              >
                <div className="ds-field">
                  <label htmlFor="wv-target-id" className="ds-label">
                    Uzak masaüstü adresi (9 haneli kod)
                  </label>
                  <input
                    id="wv-target-id"
                    type="text"
                    inputMode="numeric"
                    value={targetId}
                    onChange={(e) => setTargetId(formatAysId(e.target.value))}
                    placeholder="482 910 334"
                    maxLength={11}
                    className="ds-input"
                    style={{ fontVariantNumeric: 'tabular-nums', fontSize: '16px', fontWeight: 500 }}
                  />
                </div>

                {errorText && (
                  <p role="alert" className="ds-field-error">
                    {errorText}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!wsConnected}
                  className="ds-btn ds-btn-primary"
                  style={{ width: '100%' }}
                >
                  Bağlan
                </button>
              </form>

              <hr className="ds-divider" style={{ margin: 'var(--space-8) 0' }} />

              {/* 3. Son Bağlantılar ve Listem (2 sade sekme) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-16)' }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    borderBottom: '1px solid var(--border)',
                    paddingBottom: '8px',
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px' }} role="tablist">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={deviceTab === 'recent'}
                      onClick={() => setDeviceTab('recent')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        minHeight: '38px',
                        padding: '0 10px',
                        borderRadius: 'var(--radius-sm)',
                        border: 0,
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: deviceTab === 'recent' ? 600 : 500,
                        backgroundColor: deviceTab === 'recent' ? 'var(--bg-alt)' : 'transparent',
                        color: deviceTab === 'recent' ? 'var(--text)' : 'var(--text-muted)',
                      }}
                    >
                      <Clock size={15} aria-hidden="true" />
                      <span>Son bağlantılar ({recentDevices.length})</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={deviceTab === 'favorites'}
                      onClick={() => setDeviceTab('favorites')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        minHeight: '38px',
                        padding: '0 10px',
                        borderRadius: 'var(--radius-sm)',
                        border: 0,
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: deviceTab === 'favorites' ? 600 : 500,
                        backgroundColor: deviceTab === 'favorites' ? 'var(--bg-alt)' : 'transparent',
                        color: deviceTab === 'favorites' ? 'var(--text)' : 'var(--text-muted)',
                      }}
                    >
                      <Folder size={15} aria-hidden="true" />
                      <span>Listem ({favoriteDevices.length})</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={deviceTab === 'history'}
                      onClick={() => {
                        setDeviceTab('history');
                        if (wsRef.current?.readyState === WebSocket.OPEN) {
                          sendSignal({ type: 'get-connection-history' });
                        }
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        minHeight: '38px',
                        padding: '0 10px',
                        borderRadius: 'var(--radius-sm)',
                        border: 0,
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: deviceTab === 'history' ? 600 : 500,
                        backgroundColor: deviceTab === 'history' ? 'var(--bg-alt)' : 'transparent',
                        color: deviceTab === 'history' ? 'var(--text)' : 'var(--text-muted)',
                      }}
                    >
                      <ShieldCheck size={15} aria-hidden="true" />
                      <span>Geçmiş ({connectionHistory.length})</span>
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {deviceTab === 'favorites' && (
                      <button
                        type="button"
                        onClick={() => setAddingFolder((v) => !v)}
                        className="ds-btn ds-btn-secondary"
                        style={{ height: '36px', padding: '0 10px', fontSize: '14px' }}
                      >
                        <FolderPlus size={15} aria-hidden="true" />
                        <span>Klasör</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setEditDeviceModal({
                          isNew: true,
                          id: '',
                          alias: '',
                          password: '',
                          favorite: true,
                          folder: selectedFolder === 'ALL' ? 'Genel' : selectedFolder,
                        })
                      }
                      className="ds-btn ds-btn-secondary"
                      style={{ height: '36px', padding: '0 10px', fontSize: '14px' }}
                    >
                      <Plus size={15} aria-hidden="true" />
                      <span>Ekle</span>
                    </button>
                  </div>
                </div>

                {deviceTab === 'favorites' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedFolder('ALL')}
                        style={{
                          height: '32px',
                          padding: '0 10px',
                          borderRadius: 'var(--radius-sm)',
                          border: selectedFolder === 'ALL' ? '1px solid var(--accent)' : '1px solid var(--border)',
                          backgroundColor: selectedFolder === 'ALL' ? '#FEF2F2' : 'var(--bg)',
                          color: selectedFolder === 'ALL' ? 'var(--accent)' : 'var(--text)',
                          fontSize: '14px',
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        Tümü ({favoriteDevices.length})
                      </button>
                      {allFolders.map((fname) => {
                        const count = favoriteDevices.filter((d) => (d.folder || 'Genel') === fname).length;
                        const active = selectedFolder === fname;
                        return (
                          <div
                            key={fname}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              borderRadius: 'var(--radius-sm)',
                              border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
                              backgroundColor: active ? '#FEF2F2' : 'var(--bg)',
                              color: active ? 'var(--accent)' : 'var(--text)',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedFolder(fname)}
                              style={{
                                height: '32px',
                                padding: '0 8px',
                                border: 0,
                                background: 'transparent',
                                color: 'inherit',
                                fontSize: '14px',
                                fontWeight: 500,
                                cursor: 'pointer',
                              }}
                            >
                              {fname} ({count})
                            </button>
                            {fname !== 'Genel' && (
                              <button
                                type="button"
                                aria-label={`${fname} klasörünü sil`}
                                onClick={() => handleDeleteFolder(fname)}
                                style={{
                                  height: '32px',
                                  padding: '0 6px 0 2px',
                                  border: 0,
                                  background: 'transparent',
                                  color: 'inherit',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                }}
                              >
                                <X size={14} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {addingFolder && (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input
                          autoFocus
                          value={newFolderName}
                          onChange={(e) => setNewFolderName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddFolder();
                            } else if (e.key === 'Escape') {
                              setAddingFolder(false);
                              setNewFolderName('');
                            }
                          }}
                          placeholder="Klasör adı"
                          maxLength={24}
                          className="ds-input"
                          style={{ height: '38px', fontSize: '14px' }}
                        />
                        <button
                          type="button"
                          onClick={handleAddFolder}
                          className="ds-btn ds-btn-secondary"
                          style={{ height: '38px', padding: '0 14px', fontSize: '14px' }}
                        >
                          Ekle
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {deviceTab === 'history' ? (
                  connectionHistory.length === 0 ? (
                    <p className="ds-muted" style={{ padding: 'var(--space-12) 0' }}>
                      Henüz gelen veya giden bağlantı kaydı yok.
                    </p>
                  ) : (
                    <ul
                      style={{
                        listStyle: 'none',
                        margin: 0,
                        padding: 0,
                        borderTop: '1px solid var(--border)',
                        maxHeight: '280px',
                        overflowY: 'auto',
                      }}
                    >
                      {connectionHistory.map((item) => {
                        const isIncoming = myId ? item.targetAysId === myId : Boolean(item.proUserName);
                        const actorText = isIncoming
                          ? item.proUserName
                            ? `${item.proUserName}${item.organizationName ? ` · ${item.organizationName}` : ''}`
                            : item.callerName
                          : item.deviceAlias || item.targetName || formatAysId(item.targetAysId);
                        const peerId = isIncoming ? item.callerAysId : item.targetAysId;
                        return (
                          <li
                            key={item.id}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '4px',
                              padding: '10px 0',
                              borderBottom: '1px solid var(--border)',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                              <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text)' }} className="truncate">
                                {actorText}
                              </span>
                              <span className="ds-badge shrink-0">
                                {item.authMethod === 'password' ? 'Şifre ile' : 'İzin ile'}
                              </span>
                            </div>
                            <div
                              style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '8px',
                                fontSize: '14px',
                                color: 'var(--text-muted)',
                              }}
                            >
                              <span>
                                {isIncoming ? 'Gelen bağlantı' : 'Giden bağlantı'} ·{' '}
                                <span style={{ fontFamily: 'var(--font-mono)' }}>{formatAysId(peerId)}</span>
                              </span>
                              <span>
                                {new Date(item.startedAt).toLocaleString('tr-TR', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}{' '}
                                · {formatHistoryDuration(item.durationSeconds)}
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )
                ) : activeList.length === 0 ? (
                  <p className="ds-muted" style={{ padding: 'var(--space-12) 0' }}>
                    {deviceTab === 'favorites'
                      ? selectedFolder === 'ALL'
                        ? 'Listenizde kayıtlı cihaz yok.'
                        : `"${selectedFolder}" klasöründe cihaz yok.`
                      : 'Henüz son bağlanılan cihaz yok.'}
                  </p>
                ) : (
                  <ul
                    style={{
                      listStyle: 'none',
                      margin: 0,
                      padding: 0,
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    {activeList.map((d) => (
                      <li
                        key={d.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          padding: '10px 0',
                          borderBottom: '1px solid var(--border)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setTargetId(formatAysId(d.id));
                            if (d.password) setPassword(d.password);
                          }}
                          onDoubleClick={() => initiateConnect(d.id, d.password)}
                          title="Seçmek için tıklayın, bağlanmak için çift tıklayın"
                          style={{
                            flex: 1,
                            minWidth: 0,
                            textAlign: 'left',
                            background: 'transparent',
                            border: 0,
                            padding: 0,
                            cursor: 'pointer',
                            color: 'var(--text)',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '15px', fontWeight: 500 }} className="truncate">
                              {d.alias}
                            </span>
                            {d.password && (
                              <Lock size={14} style={{ color: 'var(--success)', flexShrink: 0 }} aria-hidden="true" />
                            )}
                          </div>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              marginTop: '2px',
                              fontSize: '14px',
                              color: 'var(--text-muted)',
                              fontFamily: 'var(--font-mono)',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            <span>{formatAysId(d.id)}</span>
                            {d.favorite && (deviceTab === 'recent' || selectedFolder === 'ALL') && (
                              <span className="ds-badge" style={{ fontFamily: 'var(--font-sans)' }}>
                                {d.folder || 'Genel'}
                              </span>
                            )}
                          </div>
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(d.id)}
                            aria-label={d.favorite ? 'Listemden çıkar' : 'Listeme ekle'}
                            className="ds-icon-btn"
                            style={{ width: '36px', height: '36px', border: 0 }}
                          >
                            <Star
                              size={16}
                              style={{
                                color: d.favorite ? 'var(--accent)' : 'var(--text-muted)',
                                fill: d.favorite ? 'var(--accent)' : 'none',
                              }}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditDeviceModal({
                                isNew: false,
                                id: formatAysId(d.id),
                                alias: d.alias,
                                password: d.password || '',
                                favorite: Boolean(d.favorite),
                                folder: d.folder || 'Genel',
                              })
                            }
                            aria-label="Cihazı düzenle"
                            className="ds-icon-btn"
                            style={{ width: '36px', height: '36px', border: 0, color: 'var(--text-muted)' }}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSavedDevice(d.id)}
                            aria-label="Cihazı sil"
                            className="ds-icon-btn"
                            style={{ width: '36px', height: '36px', border: 0, color: 'var(--text-muted)' }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Nasıl çalışır — Kartsız 2 Adımlı Düz Liste */}
            <div style={{ marginTop: 'var(--space-48)' }}>
              <h2 className="ds-h3" style={{ marginBottom: 'var(--space-16)' }}>
                Nasıl çalışır
              </h2>
              <ol
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  borderTop: '1px solid var(--border)',
                }}
              >
                <li style={{ padding: 'var(--space-16) 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>
                    Adım 1: AysDesk&apos;i çalıştırın
                  </div>
                  <p className="ds-muted" style={{ marginTop: '4px' }}>
                    Bağlanacağınız bilgisayarda AysDesk uygulamasını açıp ekrandaki 9 haneli kodu görün.
                  </p>
                </li>
                <li style={{ padding: 'var(--space-16) 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text)' }}>
                    Adım 2: Kodu girin
                  </div>
                  <p className="ds-muted" style={{ marginTop: '4px' }}>
                    9 haneli adresi yukarıdaki alana yazıp Bağlan&apos;a basın ve karşı tarafın onayını veya şifresini girin.
                  </p>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Favori / Cihaz Düzenleme Modalı */}
      {editDeviceModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={saveEditDeviceModal}
            className="ds-card w-full max-w-md space-y-4"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="ds-h3">
                {editDeviceModal.isNew ? 'Yeni cihaz ekle' : 'Cihazı düzenle'}
              </h3>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => setEditDeviceModal(null)}
                className="ds-icon-btn"
                style={{ width: '36px', height: '36px', border: 0 }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="ds-field">
              <label className="ds-label">9 Haneli AysDesk kodu</label>
              <input
                required
                inputMode="numeric"
                disabled={!editDeviceModal.isNew}
                value={editDeviceModal.id}
                onChange={(e) =>
                  setEditDeviceModal({ ...editDeviceModal, id: formatAysId(e.target.value) })
                }
                placeholder="482 910 334"
                maxLength={11}
                className="ds-input font-mono tabular-nums disabled:opacity-60"
              />
            </div>

            <div className="ds-field">
              <label className="ds-label">Cihaz adı</label>
              <input
                required
                value={editDeviceModal.alias}
                onChange={(e) => setEditDeviceModal({ ...editDeviceModal, alias: e.target.value })}
                placeholder="Örn: Muhasebe Bilgisayarı"
                className="ds-input"
              />
            </div>

            <div className="ds-field">
              <label className="ds-label">
                Gözetimsiz erişim şifresi <span className="ds-muted">(isteğe bağlı)</span>
              </label>
              <input
                type="password"
                value={editDeviceModal.password}
                onChange={(e) =>
                  setEditDeviceModal({ ...editDeviceModal, password: e.target.value })
                }
                placeholder="Opsiyonel"
                className="ds-input"
              />
            </div>

            <label className="ds-choice-row">
              <input
                type="checkbox"
                checked={editDeviceModal.favorite}
                onChange={(e) =>
                  setEditDeviceModal({ ...editDeviceModal, favorite: e.target.checked })
                }
                className="ds-checkbox"
              />
              <span>Listeme kaydet</span>
            </label>

            {editDeviceModal.favorite && (
              <div className="ds-field">
                <label className="ds-label">Klasör</label>
                <select
                  value={folders.includes(editDeviceModal.folder) ? editDeviceModal.folder : 'Genel'}
                  onChange={(e) =>
                    setEditDeviceModal({ ...editDeviceModal, folder: e.target.value })
                  }
                  className="ds-select"
                >
                  {folders.map((fname) => (
                    <option key={fname} value={fname}>
                      {fname}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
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

      {/* Web Ayarlar Modalı (Profil + Engellenen Cihazlar) */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              localStorage.setItem('aysdesk_web_nickname', nickname.trim());
              localStorage.setItem('aysdesk_web_avatar', avatarDataUrl);
              sendSignal({
                type: 'register',
                preferredId: myId || localStorage.getItem('aysdesk_web_id') || undefined,
                displayName: nickname.trim() || 'Web Tarayıcı',
                avatarDataUrl: avatarDataUrl || undefined,
                platform: 'web',
              });
              setSettingsOpen(false);
              showToast('Ayarlar kaydedildi.');
            }}
            className="ds-card w-full max-w-md max-h-[88vh] overflow-y-auto space-y-4"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="ds-h3">Profil ve engellenen cihazlar</h3>
              <button
                type="button"
                aria-label="Ayarları kapat"
                onClick={() => setSettingsOpen(false)}
                className="ds-icon-btn"
                style={{ width: '36px', height: '36px', border: 0 }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <label className="relative cursor-pointer shrink-0">
                {avatarDataUrl ? (
                  <img
                    src={avatarDataUrl}
                    alt="Profil"
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: 'var(--radius)',
                      objectFit: 'cover',
                      border: '1px solid var(--border)',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: 'var(--radius)',
                      backgroundColor: 'var(--bg-alt)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <User size={20} />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      try {
                        setAvatarDataUrl(await resizeAvatarFile(f));
                      } catch {
                        showToast('Profil resmi yüklenemedi.');
                      }
                    }
                    e.target.value = '';
                  }}
                />
              </label>
              <div className="ds-field flex-1 min-w-0">
                <label className="ds-label">Takma ad</label>
                <input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Web Tarayıcı"
                  maxLength={32}
                  className="ds-input"
                />
              </div>
            </div>
            {avatarDataUrl && (
              <button
                type="button"
                onClick={() => setAvatarDataUrl('')}
                className="ds-link ds-link-compact"
                style={{ color: 'var(--danger)', border: 0, background: 'transparent', cursor: 'pointer' }}
              >
                Profil resmini kaldır
              </button>
            )}

            <hr className="ds-divider" style={{ margin: 'var(--space-8) 0' }} />

            <div className="space-y-3">
              <div className="ds-label flex items-center gap-1.5">
                <Ban size={16} style={{ color: 'var(--danger)' }} aria-hidden="true" />
                <span>Engellenen cihazlar ({blockedIds.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  value={newBlockId}
                  onChange={(e) => setNewBlockId(formatAysId(e.target.value))}
                  placeholder="9 haneli kod ekle"
                  maxLength={11}
                  className="ds-input font-mono tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => {
                    const clean = newBlockId.replace(/\D/g, '');
                    if (clean.length !== 9) return;
                    if (!blockedIds.includes(clean)) setBlockedIds((prev) => [clean, ...prev]);
                    setNewBlockId('');
                  }}
                  className="ds-btn ds-btn-secondary shrink-0"
                  style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                >
                  Engelle
                </button>
              </div>
              {blockedIds.length > 0 && (
                <div className="max-h-28 overflow-y-auto divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
                  {blockedIds.map((bid) => (
                    <div key={bid} className="flex items-center justify-between py-2 text-sm">
                      <span className="font-mono tabular-nums">{formatAysId(bid)}</span>
                      <button
                        type="button"
                        onClick={() => setBlockedIds((prev) => prev.filter((x) => x !== bid))}
                        className="ds-link ds-link-compact"
                        style={{ border: 0, background: 'transparent', cursor: 'pointer' }}
                      >
                        Kaldır
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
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

      {/* Giden Bağlantı İsteği — Onay Bekleniyor + Şifre + Ön Sohbet Modalı */}
      {pendingOutgoing && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div
            className="ds-card w-full max-w-md space-y-4"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          >
            <div className="flex items-center gap-3">
              {pendingOutgoing.targetAvatar ? (
                <img
                  src={pendingOutgoing.targetAvatar}
                  alt=""
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: 'var(--radius)',
                    objectFit: 'cover',
                    border: '1px solid var(--border)',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: 'var(--radius)',
                    backgroundColor: 'var(--bg-alt)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent)',
                  }}
                >
                  <Monitor size={20} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="ds-h3 truncate">
                  {pendingOutgoing.autoConnecting ? 'Bağlantı kuruluyor' : 'Onay bekleniyor'}
                </h3>
                <p className="ds-muted truncate">
                  {pendingOutgoing.targetName} ({formatAysId(pendingOutgoing.targetId)})
                </p>
              </div>
            </div>

            <hr className="ds-divider" style={{ margin: 'var(--space-8) 0' }} />

            {pendingOutgoing.autoConnecting ? (
              <p className="ds-muted">
                Kayıtlı erişim şifresi ile uzak masaüstü oturumu başlatılıyor.
              </p>
            ) : (
              <>
                <form onSubmit={handleSubmitModalPassword} className="space-y-2">
                  <label className="ds-label">Gözetimsiz şifre ile hemen bağlan</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      value={modalPassword}
                      onChange={(e) => setModalPassword(e.target.value)}
                      placeholder="Şifre girin"
                      className="ds-input"
                    />
                    <button
                      type="submit"
                      disabled={!pendingOutgoing.sessionId || !modalPassword}
                      className="ds-btn ds-btn-primary shrink-0"
                    >
                      Şifreyle gir
                    </button>
                  </div>
                  {modalPasswordErr && <p className="ds-field-error">{modalPasswordErr}</p>}
                </form>

                <hr className="ds-divider" style={{ margin: 'var(--space-8) 0' }} />

                <div className="space-y-2">
                  <div className="ds-label flex items-center gap-1.5">
                    <MessageSquare size={16} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                    <span>Sohbet</span>
                  </div>
                  <div className="max-h-32 overflow-y-auto space-y-2 text-sm border border-[var(--border)] rounded-[8px] p-3 bg-[var(--bg-alt)]">
                    {preChatLogs.length === 0 ? (
                      <p className="ds-muted text-center">
                        Onay beklerken karşı tarafa mesaj yazabilirsiniz.
                      </p>
                    ) : (
                      preChatLogs.map((c) => (
                        <div key={c.id} className={`flex flex-col ${c.isMe ? 'items-end' : 'items-start'}`}>
                          <div
                            style={{
                              maxWidth: '85%',
                              padding: '6px 10px',
                              borderRadius: 'var(--radius)',
                              fontSize: '14px',
                              backgroundColor: c.isMe ? 'var(--accent)' : 'var(--bg)',
                              color: c.isMe ? '#FFFFFF' : 'var(--text)',
                              border: c.isMe ? '0' : '1px solid var(--border)',
                            }}
                          >
                            {c.text}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <form
                    onSubmit={(e) => sendPreChat(e, pendingOutgoing.sessionId, pendingOutgoing.targetId)}
                    className="flex items-center gap-2"
                  >
                    <input
                      value={preChatInput}
                      onChange={(e) => setPreChatInput(e.target.value)}
                      placeholder="Mesaj yazın"
                      className="ds-input"
                    />
                    <button
                      type="submit"
                      aria-label="Mesaj gönder"
                      disabled={!pendingOutgoing.sessionId}
                      className="ds-btn ds-btn-secondary shrink-0"
                      style={{ padding: '0 14px' }}
                    >
                      <Send size={16} />
                    </button>
                  </form>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={handleCancelOutgoing}
              className="ds-btn ds-btn-secondary"
              style={{ width: '100%', borderColor: 'var(--danger)', color: 'var(--danger)' }}
            >
              İsteği iptal et
            </button>
          </div>
        </div>
      )}

      {/* Gelen Bağlantı İsteği Modalı (+ Ön Sohbet + Engelle) */}
      {incoming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div
            className="ds-card w-full max-w-md space-y-4"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          >
            <div className="flex items-center gap-3">
              {incoming.requesterAvatar ? (
                <img
                  src={incoming.requesterAvatar}
                  alt=""
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: 'var(--radius)',
                    objectFit: 'cover',
                    border: '1px solid var(--border)',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: 'var(--radius)',
                    backgroundColor: 'var(--bg-alt)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent)',
                  }}
                >
                  <User size={20} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h3 className="ds-h3">Bağlantı isteği</h3>
                <p className="ds-muted truncate">
                  {incoming.requesterName} ({formatAysId(incoming.fromId)}) · {incoming.requesterIp}
                </p>
              </div>
            </div>

            <div className="border-t border-b border-[var(--border)] py-2">
              {(
                [
                  ['controlInput', 'Klavye ve fare kontrolü'],
                  ['clipboard', 'Pano (kopyala/yapıştır) paylaşımı'],
                  ['audio', 'Sistem sesi aktarımı'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="ds-choice-row" style={{ width: '100%' }}>
                  <input
                    type="checkbox"
                    checked={perms[key]}
                    onChange={(e) => setPerms((p) => ({ ...p, [key]: e.target.checked }))}
                    className="ds-checkbox"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="space-y-2">
              <div className="ds-label flex items-center gap-1.5">
                <MessageSquare size={16} style={{ color: 'var(--accent)' }} aria-hidden="true" />
                <span>Sohbet</span>
              </div>
              <div className="max-h-28 overflow-y-auto space-y-2 border border-[var(--border)] rounded-[8px] p-3 bg-[var(--bg-alt)]">
                {preChatLogs.length === 0 ? (
                  <p className="ds-muted text-center">
                    Onaylamadan önce karşı tarafla yazışabilirsiniz.
                  </p>
                ) : (
                  preChatLogs.map((c) => (
                    <div key={c.id} className={`flex flex-col ${c.isMe ? 'items-end' : 'items-start'}`}>
                      <div
                        style={{
                          maxWidth: '85%',
                          padding: '6px 10px',
                          borderRadius: 'var(--radius)',
                          fontSize: '14px',
                          backgroundColor: c.isMe ? 'var(--accent)' : 'var(--bg)',
                          color: c.isMe ? '#FFFFFF' : 'var(--text)',
                          border: c.isMe ? '0' : '1px solid var(--border)',
                        }}
                      >
                        {c.text}
                      </div>
                    </div>
                  ))
                )}
              </div>
              <form
                onSubmit={(e) => sendPreChat(e, incoming.sessionId, incoming.fromId)}
                className="flex items-center gap-2"
              >
                <input
                  value={preChatInput}
                  onChange={(e) => setPreChatInput(e.target.value)}
                  placeholder="Mesaj yazın"
                  className="ds-input"
                />
                <button type="submit" aria-label="Gönder" className="ds-btn ds-btn-secondary shrink-0">
                  <Send size={16} />
                </button>
              </form>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPreChatLogs([]);
                  rejectIncoming();
                }}
                className="ds-btn ds-btn-secondary"
              >
                Reddet
              </button>
              <button
                type="button"
                onClick={() => setConfirmBlockReq(incoming)}
                className="ds-btn ds-btn-secondary"
                style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
              >
                Engelle
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreChatLogs((prevPre) => {
                    if (prevPre.length > 0) setChatLogs((c) => [...c, ...prevPre]);
                    return [];
                  });
                  acceptIncoming();
                }}
                className="ds-btn ds-btn-primary"
              >
                Kabul Et
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Engelleme Onay Diyaloğu */}
      {confirmBlockReq && (
        <div className="fixed inset-0 z-[60] bg-black/45 flex items-center justify-center p-4">
          <div
            className="ds-card w-full max-w-xs text-center space-y-3"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          >
            <h4 className="ds-h3">Cihazı engelle</h4>
            <p className="ds-muted">
              <strong>{confirmBlockReq.requesterName}</strong> ({formatAysId(confirmBlockReq.fromId)})
              cihazını engellemek istediğinize emin misiniz?
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmBlockReq(null)}
                className="ds-btn ds-btn-secondary"
              >
                Vazgeç
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = confirmBlockReq.fromId;
                  if (!blockedIds.includes(id)) setBlockedIds((prev) => [id, ...prev]);
                  sendSignal({
                    type: 'connect-response',
                    sessionId: confirmBlockReq.sessionId,
                    targetId: id,
                    accepted: false,
                    reason: 'Bu cihaz tarafından engellendiniz.',
                  });
                  setConfirmBlockReq(null);
                  setIncoming(null);
                  setPreChatLogs([]);
                  showToast(`${formatAysId(id)} engellendi.`);
                }}
                className="ds-btn ds-btn-secondary"
                style={{ backgroundColor: 'var(--danger)', borderColor: 'var(--danger)', color: '#FFFFFF' }}
              >
                Evet, Engelle
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Bağlantıyı Terse Çevirme Onay Modalı */}
      {reversePrompt && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-[8px] border border-[var(--border)] p-6 space-y-4"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
          >
            <div className="flex items-center gap-3">
              <ArrowLeftRight size={22} style={{ color: 'var(--accent)' }} className="shrink-0" />
              <div>
                <h3 className="text-[17px] font-semibold">Bağlantıyı Terse Çevir</h3>
                <p className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
                  {reversePrompt.requesterName} bağlantıyı tersine çevirmek istiyor.
                </p>
              </div>
            </div>
            <p className="text-[14px]" style={{ color: 'var(--text-muted)' }}>
              Onaylarsanız mevcut oturum yönü değişecek ve roller yer değiştirecektir.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  sendSignal({
                    type: 'reverse-response',
                    sessionId: reversePrompt.sessionId,
                    accepted: false,
                  });
                  setReversePrompt(null);
                }}
                className="ds-btn ds-btn-secondary"
                style={{ height: '38px', fontSize: '14px' }}
              >
                Reddet
              </button>
              <button
                type="button"
                onClick={() => {
                  sendSignal({
                    type: 'reverse-response',
                    sessionId: reversePrompt.sessionId,
                    accepted: true,
                  });
                  setReversePrompt(null);
                }}
                className="ds-btn ds-btn-primary"
                style={{ height: '38px', fontSize: '14px' }}
              >
                Onayla ve Çevir
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
