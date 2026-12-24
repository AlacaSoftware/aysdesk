import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import express from 'express';
import WebSocket from 'ws';
import {
  BinaryFrameAssembler,
  DEFAULT_BRANDING,
  formatAysId,
  normalizeVideoPointer,
  packFrameChunks,
  type SignalMessage,
} from '../shared/src/index.ts';
import { isIpAllowed, isPrivateLanIp, normalizeIp, validateWebhookUrl, type SecuritySettings } from '../server/src/security.ts';
import { sanitizeBranding, slugifyExeName } from '../server/src/builder.ts';
import { AysSignalingServer } from '../server/src/signaling.ts';
import { hashAdminPassword, verifyAdminPassword } from '../server/src/adminServer.ts';
import {
  createOrganizationUser,
  createProEnrollLink,
  ensureBootstrapOrganization,
  ensureFolder,
  findOrganizationEnrollLinkByCode,
  listDeviceConnectionHistory,
  listOrganizationConnectionLogs,
  listOrganizationUsers,
  signProToken,
  upsertOrganizationDevice,
} from '../server/src/proStore.ts';
import { registerProAndIntegrationRoutes } from '../server/src/proRoutes.ts';

test('formatAysId: 9 haneli ID formatlama ve temizleme', () => {
  assert.equal(formatAysId('482910334'), '482 910 334');
  assert.equal(formatAysId('482-910 334999'), '482 910 334');
  assert.equal(formatAysId('abc12345'), '123 45');
  assert.equal(formatAysId(''), '');
});

test('packFrameChunks & BinaryFrameAssembler: 80KB JPEG karesini 15KB parçalara bölüp eksiksiz birleştirir', async () => {
  const sample = new Uint8Array(80 * 1024);
  for (let i = 0; i < sample.length; i++) sample[i] = i & 0xff;
  const packets = packFrameChunks(42, sample);
  assert.ok(packets.length >= 6);
  for (const p of packets) assert.ok(p.byteLength <= 16 * 1024);

  const assembler = new BinaryFrameAssembler();
  let assembled: Blob | null = null;
  for (const p of packets) {
    assembled = assembler.push(p);
  }
  assert.ok(assembled);
  const out = new Uint8Array(await assembled!.arrayBuffer());
  assert.equal(out.byteLength, sample.byteLength);
  assert.equal(out[0], sample[0]);
  assert.equal(out[out.length - 1], sample[sample.length - 1]);
});

test('normalizeVideoPointer: dikey mobil ekranda letterbox boşluğunu doğru çıkarır', () => {
  // Telefon dikey ekranı: 400x800 kutu içinde 1920x1080 (16:9) video -> çizilen video 400x225, top offset = (800-225)/2 = 287.5
  const rect = { left: 0, top: 0, width: 400, height: 800 };
  const topEdge = normalizeVideoPointer(200, 287.5, rect, 1920, 1080);
  const center = normalizeVideoPointer(200, 400, rect, 1920, 1080);
  const bottomEdge = normalizeVideoPointer(200, 512.5, rect, 1920, 1080);

  assert.ok(Math.abs(topEdge.x - 0.5) < 0.001);
  assert.ok(Math.abs(topEdge.y - 0.0) < 0.001);
  assert.ok(Math.abs(center.x - 0.5) < 0.001);
  assert.ok(Math.abs(center.y - 0.5) < 0.001);
  assert.ok(Math.abs(bottomEdge.y - 1.0) < 0.001);
});

test('normalizeVideoPointer: geniş ekranda sol/sağ pillarbox boşluğunu doğru çıkarır', () => {
  // 1000x500 kutu içinde 1000x1000 (1:1) video -> çizilen video 500x500, left offset = 250
  const rect = { left: 0, top: 0, width: 1000, height: 500 };
  const leftEdge = normalizeVideoPointer(250, 250, rect, 1000, 1000);
  const rightEdge = normalizeVideoPointer(750, 250, rect, 1000, 1000);

  assert.ok(Math.abs(leftEdge.x - 0.0) < 0.001);
  assert.ok(Math.abs(rightEdge.x - 1.0) < 0.001);
});

test('slugifyExeName & sanitizeBranding: Türkçe karakter dönüşümü ve AYS Yazılım ibaresi koruması', () => {
  assert.equal(slugifyExeName('Çağrı Şirket ĞüÖ'), 'CagriSirketGuO');
  assert.equal(slugifyExeName('   '), 'AysDeskCustom');

  const cfg = sanitizeBranding(
    {
      appName: 'FirmaDesk',
      companyName: 'Örnek A.Ş.',
      accentColor: 'invalid-color',
      poweredByText: 'Hacklemeye çalışsa bile',
    },
    'AYSDESK-PUB-TEST',
  );
  assert.equal(cfg.appName, 'FirmaDesk');
  assert.equal(cfg.accentColor, DEFAULT_BRANDING.accentColor);
  assert.equal(cfg.poweredByText, 'Powered by AysDesk · AYS Yazılım');
});

test('IP Whitelist (CIDR) ve LAN-Only güvenlik kuralları', () => {
  assert.equal(normalizeIp('::ffff:192.168.1.20'), '192.168.1.20');
  assert.equal(isPrivateLanIp('192.168.1.50'), true);
  assert.equal(isPrivateLanIp('10.0.0.5'), true);
  assert.equal(isPrivateLanIp('8.8.8.8'), false);

  const lanSec: SecuritySettings = {
    ipWhitelist: [],
    lanOnlyMode: true,
    publicServerUrl: '',
    githubRepoUrl: '',
    turnUrls: [],
    turnUsername: '',
    turnCredential: '',
  };
  assert.equal(isIpAllowed('192.168.1.15', lanSec), true);
  assert.equal(isIpAllowed('8.8.8.8', lanSec), false);
  assert.equal(isIpAllowed('127.0.0.1', lanSec), true);

  const cidrSec: SecuritySettings = {
    ...lanSec,
    lanOnlyMode: false,
    ipWhitelist: ['192.168.10.0/24', '203.0.113.5'],
  };
  assert.equal(isIpAllowed('192.168.10.42', cidrSec), true);
  assert.equal(isIpAllowed('192.168.11.42', cidrSec), false);
  assert.equal(isIpAllowed('203.0.113.5', cidrSec), true);
});

test('AysSignalingServer: ID kaydı, heartbeat, şifreli gizlilik yetkisi ve kapatınca oturum düşmesi', async () => {
  const srv = http.createServer();
  const sec: SecuritySettings = {
    ipWhitelist: [],
    lanOnlyMode: false,
    publicServerUrl: '',
    githubRepoUrl: '',
    turnUrls: ['stun:stun.l.google.com:19302', 'turn:global.relay.metered.ca:443'],
    turnUsername: 'u',
    turnCredential: 'p',
  };
  new AysSignalingServer(
    srv,
    { publicKey: 'AYSDESK-PUB-UNIT', publicKeyPem: '', privateKeyPem: '', createdAt: '' },
    () => sec,
  );

  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', () => resolve()));
  const addr = srv.address() as { port: number };
  const wsUrl = `ws://127.0.0.1:${addr.port}/ws`;

  const waitMsg = (ws: WebSocket, type: SignalMessage['type']) =>
    new Promise<SignalMessage>((resolve) => {
      const handler = (raw: WebSocket.RawData) => {
        const parsed = JSON.parse(raw.toString()) as SignalMessage;
        if (parsed.type === type) {
          ws.off('message', handler);
          resolve(parsed);
        }
      };
      ws.on('message', handler);
    });

  const hostWs = new WebSocket(wsUrl);
  const viewerWs = new WebSocket(wsUrl);
  await Promise.all([
    new Promise<void>((r) => hostWs.once('open', () => r())),
    new Promise<void>((r) => viewerWs.once('open', () => r())),
  ]);

  const passHash = crypto.createHash('sha256').update('gizli123').digest('hex');
  const hostRegP = waitMsg(hostWs, 'registered');
  hostWs.send(
    JSON.stringify({
      type: 'register',
      displayName: 'HostPC',
      appVersion: '2.0.3',
      platform: 'windows',
      hasUnattendedPassword: true,
      unattendedPasswordHash: passHash,
    }),
  );
  const hostReg = (await hostRegP) as Extract<SignalMessage, { type: 'registered' }>;
  assert.equal(hostReg.id.length, 9);
  assert.equal(hostReg.iceServers.length, 2);

  // Heartbeat ping -> pong
  const pongP = waitMsg(hostWs, 'pong');
  hostWs.send(JSON.stringify({ type: 'ping' }));
  await pongP;

  const viewerRegP = waitMsg(viewerWs, 'registered');
  viewerWs.send(JSON.stringify({ type: 'register', displayName: 'ViewerWeb', platform: 'web' }));
  await viewerRegP;

  // Şifreli bağlantı isteği -> Host'a passwordValid: true gitmeli
  const incomingP = waitMsg(hostWs, 'incoming-request');
  viewerWs.send(
    JSON.stringify({
      type: 'connect-request',
      targetId: hostReg.id,
      requesterName: 'ViewerWeb',
      password: 'gizli123',
    }),
  );
  const incoming = (await incomingP) as Extract<SignalMessage, { type: 'incoming-request' }>;
  assert.equal(incoming.passwordValid, true);

  // Host onaylar -> Viewer authenticatedByPassword: true alır
  const respP = waitMsg(viewerWs, 'connect-response');
  hostWs.send(
    JSON.stringify({
      type: 'connect-response',
      sessionId: incoming.sessionId,
      targetId: incoming.fromId,
      accepted: true,
      authenticatedByPassword: true,
    }),
  );
  const resp = (await respP) as Extract<SignalMessage, { type: 'connect-response' }>;
  assert.equal(resp.accepted, true);
  assert.equal(resp.authenticatedByPassword, true);

  // Viewer bağlantıyı kapattığında Host'a anında session-end gitmeli
  const endP = waitMsg(hostWs, 'session-end');
  viewerWs.close();
  const endMsg = (await endP) as Extract<SignalMessage, { type: 'session-end' }>;
  assert.equal(endMsg.sessionId, incoming.sessionId);

  // Yeni bağlantı isteği gönderilip onaylanmadan iptal edilirse Host'a connect-cancel gitmeli
  const viewer2Ws = new WebSocket(wsUrl);
  await new Promise<void>((r) => viewer2Ws.once('open', () => r()));
  const v2RegP = waitMsg(viewer2Ws, 'registered');
  viewer2Ws.send(JSON.stringify({ type: 'register', displayName: 'Viewer2', platform: 'web' }));
  await v2RegP;

  const inc2P = waitMsg(hostWs, 'incoming-request');
  viewer2Ws.send(JSON.stringify({ type: 'connect-request', targetId: hostReg.id, requesterName: 'Viewer2' }));
  const inc2 = (await inc2P) as Extract<SignalMessage, { type: 'incoming-request' }>;

  const cancelP = waitMsg(hostWs, 'connect-cancel');
  viewer2Ws.send(JSON.stringify({ type: 'connect-cancel', targetId: hostReg.id }));
  const cancelMsg = (await cancelP) as Extract<SignalMessage, { type: 'connect-cancel' }>;
  assert.equal(cancelMsg.sessionId, inc2.sessionId);

  // 2. ve 3. istekler geçmeli, 4. istek 1 dakika içinde RATE_LIMITED dönmeli
  const pend2P = waitMsg(viewer2Ws, 'session-pending');
  viewer2Ws.send(JSON.stringify({ type: 'connect-request', targetId: hostReg.id, requesterName: 'Viewer2' }));
  const pend2 = (await pend2P) as Extract<SignalMessage, { type: 'session-pending' }>;
  assert.equal(pend2.targetHasPassword, true);

  // Bekleme ekranında pre-chat mesajı Host'a ulaşmalı
  const preChatP = waitMsg(hostWs, 'pre-chat');
  viewer2Ws.send(
    JSON.stringify({
      type: 'pre-chat',
      sessionId: pend2.sessionId,
      targetId: hostReg.id,
      sender: 'Viewer2',
      text: 'Merhaba bağlanabilir miyim?',
      timestamp: '16:45',
    }),
  );
  const preChat = (await preChatP) as Extract<SignalMessage, { type: 'pre-chat' }>;
  assert.equal(preChat.text, 'Merhaba bağlanabilir miyim?');

  // Bekleme ekranında sonradan doğru şifre gönderilince Host'a valid: true gitmeli
  const passResHostP = waitMsg(hostWs, 'password-result');
  viewer2Ws.send(
    JSON.stringify({
      type: 'submit-password',
      sessionId: pend2.sessionId,
      targetId: hostReg.id,
      password: 'gizli123',
    }),
  );
  const passResHost = (await passResHostP) as Extract<SignalMessage, { type: 'password-result' }>;
  assert.equal(passResHost.valid, true);

  // 3. istek geçer
  const pend3P = waitMsg(viewer2Ws, 'session-pending');
  viewer2Ws.send(JSON.stringify({ type: 'connect-request', targetId: hostReg.id, requesterName: 'Viewer2' }));
  await pend3P;

  // 4. istek 1 dakika içinde RATE_LIMITED hatası dönmeli
  const rateErrP = waitMsg(viewer2Ws, 'error');
  viewer2Ws.send(JSON.stringify({ type: 'connect-request', targetId: hostReg.id, requesterName: 'Viewer2' }));
  const rateErr = (await rateErrP) as Extract<SignalMessage, { type: 'error' }>;
  assert.equal(rateErr.code, 'RATE_LIMITED');

  viewer2Ws.close();
  hostWs.close();
  await new Promise<void>((resolve) => srv.close(() => resolve()));
});

test('validateWebhookUrl: SSRF ve bulut metadata adreslerini engeller', () => {
  assert.equal(validateWebhookUrl('https://erp.alacayazilim.com.tr/api/webhook', false).ok, true);
  assert.equal(validateWebhookUrl('file:///etc/passwd', false).ok, false);
  assert.equal(validateWebhookUrl('http://169.254.169.254/latest/meta-data', true).ok, false);
  assert.equal(validateWebhookUrl('http://metadata.google.internal/computeMetadata/v1/', true).ok, false);
  assert.equal(validateWebhookUrl('http://127.0.0.1:8788/admin-api/status', false).ok, false);
  assert.equal(validateWebhookUrl('http://192.168.1.10:5000/webhook', false).ok, false);
  assert.equal(validateWebhookUrl('http://192.168.1.10:5000/webhook', true).ok, true);
});

test('adminServer şifre hashleme: scrypt doğrulama ve eski SHA-256 migrasyon işareti', () => {
  const hash = hashAdminPassword('GucluSifre123!');
  assert.ok(hash.startsWith('scrypt:'));
  assert.deepEqual(verifyAdminPassword('GucluSifre123!', hash), { valid: true, needsUpgrade: false });
  assert.deepEqual(verifyAdminPassword('YanlisSifre', hash), { valid: false, needsUpgrade: false });

  const legacySha = crypto.createHash('sha256').update('EskiSifre99').digest('hex');
  assert.deepEqual(verifyAdminPassword('EskiSifre99', legacySha), { valid: true, needsUpgrade: true });
  assert.deepEqual(verifyAdminPassword('Yanlis', legacySha), { valid: false, needsUpgrade: false });
});

test('proStore: multi-tenant enroll-link kod izolasyonu ve limitsiz kod sorgusu', () => {
  const orgA = `test-org-a-${crypto.randomUUID()}`;
  const orgB = `test-org-b-${crypto.randomUUID()}`;
  const folderA = ensureFolder({ organizationId: orgA, name: 'Müşteri A' });
  const folderB = ensureFolder({ organizationId: orgB, name: 'Müşteri B' });

  const sharedCode = `TST${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const linkA = createProEnrollLink({
    organizationId: orgA,
    folderId: folderA.id,
    customerName: 'Müşteri A',
    machineAlias: 'PC-A',
    code: sharedCode,
  });
  assert.equal(linkA.code, sharedCode);

  // Org B aynı kodu göndermeye çalışırsa Org A'nın linkinin üzerine yazmamalı, yeni kod üretmeli
  const linkB = createProEnrollLink({
    organizationId: orgB,
    folderId: folderB.id,
    customerName: 'Müşteri B',
    machineAlias: 'PC-B',
    code: sharedCode,
  });
  assert.notEqual(linkB.code, sharedCode);

  const foundA = findOrganizationEnrollLinkByCode(orgA, sharedCode);
  assert.equal(foundA?.organizationId, orgA);
  assert.equal(foundA?.machineAlias, 'PC-A');
  assert.equal(findOrganizationEnrollLinkByCode(orgB, sharedCode), null);
});

test('AysSignalingServer: submit-password brute-force kilidi ve oturum dışı müdahale engeli', async () => {
  const srv = http.createServer();
  const sec: SecuritySettings = {
    ipWhitelist: [],
    lanOnlyMode: false,
    publicServerUrl: '',
    githubRepoUrl: '',
    turnUrls: [],
    turnUsername: '',
    turnCredential: '',
  };
  new AysSignalingServer(
    srv,
    { publicKey: 'AYSDESK-PUB-SEC', publicKeyPem: '', privateKeyPem: '', createdAt: '' },
    () => sec,
  );
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', () => resolve()));
  const addr = srv.address() as { port: number };
  const wsUrl = `ws://127.0.0.1:${addr.port}/ws`;

  const waitMsg = (ws: WebSocket, type: SignalMessage['type']) =>
    new Promise<SignalMessage>((resolve) => {
      const handler = (raw: WebSocket.RawData) => {
        const parsed = JSON.parse(raw.toString()) as SignalMessage;
        if (parsed.type === type) {
          ws.off('message', handler);
          resolve(parsed);
        }
      };
      ws.on('message', handler);
    });

  const hostWs = new WebSocket(wsUrl);
  const viewerWs = new WebSocket(wsUrl);
  const attackerWs = new WebSocket(wsUrl);
  await Promise.all([
    new Promise<void>((r) => hostWs.once('open', () => r())),
    new Promise<void>((r) => viewerWs.once('open', () => r())),
    new Promise<void>((r) => attackerWs.once('open', () => r())),
  ]);

  const passHash = crypto.createHash('sha256').update('DogruSifre!').digest('hex');
  const hRegP = waitMsg(hostWs, 'registered');
  hostWs.send(
    JSON.stringify({
      type: 'register',
      displayName: 'Host',
      appVersion: '2.2.16',
      platform: 'windows',
      hasUnattendedPassword: true,
      unattendedPasswordHash: passHash,
    }),
  );
  const hReg = (await hRegP) as Extract<SignalMessage, { type: 'registered' }>;

  const vRegP = waitMsg(viewerWs, 'registered');
  viewerWs.send(JSON.stringify({ type: 'register', displayName: 'Viewer', platform: 'web' }));
  await vRegP;

  const aRegP = waitMsg(attackerWs, 'registered');
  attackerWs.send(JSON.stringify({ type: 'register', displayName: 'Attacker', platform: 'web' }));
  await aRegP;

  const pendP = waitMsg(viewerWs, 'session-pending');
  viewerWs.send(JSON.stringify({ type: 'connect-request', targetId: hReg.id, requesterName: 'Viewer' }));
  const pend = (await pendP) as Extract<SignalMessage, { type: 'session-pending' }>;

  // 5 hatalı şifre denemesi sonrası 6. deneme kilitlenmeli
  for (let i = 0; i < 5; i++) {
    const resP = waitMsg(viewerWs, 'password-result');
    viewerWs.send(
      JSON.stringify({
        type: 'submit-password',
        sessionId: pend.sessionId,
        targetId: hReg.id,
        password: `yanlis-${i}`,
      }),
    );
    const res = (await resP) as Extract<SignalMessage, { type: 'password-result' }>;
    assert.equal(res.valid, false);
  }
  // 6. denemede doğru şifre bile kilitli olmalı
  const lockedP = waitMsg(viewerWs, 'password-result');
  viewerWs.send(
    JSON.stringify({
      type: 'submit-password',
      sessionId: pend.sessionId,
      targetId: hReg.id,
      password: 'DogruSifre!',
    }),
  );
  const locked = (await lockedP) as Extract<SignalMessage, { type: 'password-result' }>;
  assert.equal(locked.valid, false);
  assert.match(locked.message || '', /kilitlendi/i);

  // Üçüncü taraf attacker oturuma sahte connect-response gönderememeli
  let gotSpoofed = false;
  const onViewerMsg = (raw: WebSocket.RawData) => {
    const m = JSON.parse(raw.toString()) as SignalMessage;
    if (m.type === 'connect-response') gotSpoofed = true;
  };
  viewerWs.on('message', onViewerMsg);
  attackerWs.send(
    JSON.stringify({
      type: 'connect-response',
      sessionId: pend.sessionId,
      targetId: hReg.id,
      accepted: true,
    }),
  );
  await new Promise((r) => setTimeout(r, 80));
  viewerWs.off('message', onViewerMsg);
  assert.equal(gotSpoofed, false);

  attackerWs.close();
  viewerWs.close();
  hostWs.close();
  await new Promise<void>((resolve) => srv.close(() => resolve()));
});

test('AysSignalingServer: session handoff transfers active session to popout window seamlessly', async () => {
  const srv = http.createServer();
  const sec: SecuritySettings = {
    ipWhitelist: [],
    lanOnlyMode: false,
    publicServerUrl: '',
    githubRepoUrl: '',
    turnUrls: ['stun:stun.l.google.com:19302'],
    turnUsername: '',
    turnCredential: '',
  };
  new AysSignalingServer(
    srv,
    { publicKey: 'AYSDESK-PUB-UNIT', publicKeyPem: '', privateKeyPem: '', createdAt: '' },
    () => sec,
  );
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', () => resolve()));
  const addr = srv.address() as { port: number };
  const wsUrl = `ws://127.0.0.1:${addr.port}/ws`;

  const waitMsg = (ws: WebSocket, type: SignalMessage['type']) =>
    new Promise<SignalMessage>((resolve) => {
      const handler = (raw: WebSocket.RawData) => {
        const parsed = JSON.parse(raw.toString()) as SignalMessage;
        if (parsed.type === type) {
          ws.off('message', handler);
          resolve(parsed);
        }
      };
      ws.on('message', handler);
    });

  const hostWs = new WebSocket(wsUrl);
  const viewerWs = new WebSocket(wsUrl);
  const popoutWs = new WebSocket(wsUrl);
  await Promise.all([
    new Promise<void>((r) => hostWs.once('open', () => r())),
    new Promise<void>((r) => viewerWs.once('open', () => r())),
    new Promise<void>((r) => popoutWs.once('open', () => r())),
  ]);

  const hostRegP = waitMsg(hostWs, 'registered');
  hostWs.send(JSON.stringify({ type: 'register', displayName: 'Host', appVersion: '2.2.17', platform: 'windows' }));
  const hostReg = (await hostRegP) as Extract<SignalMessage, { type: 'registered' }>;

  const vRegP = waitMsg(viewerWs, 'registered');
  viewerWs.send(JSON.stringify({ type: 'register', displayName: 'Viewer', appVersion: '2.2.17', platform: 'windows' }));
  await vRegP;

  const pRegP = waitMsg(popoutWs, 'registered');
  popoutWs.send(JSON.stringify({ type: 'register', displayName: 'Viewer', appVersion: '2.2.17', platform: 'windows' }));
  const popReg = (await pRegP) as Extract<SignalMessage, { type: 'registered' }>;

  const incP = waitMsg(hostWs, 'incoming-request');
  viewerWs.send(JSON.stringify({ type: 'connect-request', targetId: hostReg.id, requesterName: 'Viewer' }));
  const inc = (await incP) as Extract<SignalMessage, { type: 'incoming-request' }>;

  const vRespP = waitMsg(viewerWs, 'connect-response');
  hostWs.send(
    JSON.stringify({
      type: 'connect-response',
      sessionId: inc.sessionId,
      targetId: inc.fromId,
      accepted: true,
      authenticatedByPassword: false,
      permissions: { controlInput: true, clipboard: true, fileTransfer: true, audio: false, privacyScreen: false },
    }),
  );
  await vRespP;

  const token = 'handoff-token-1234567890';
  viewerWs.send(
    JSON.stringify({ type: 'session-handoff-prepare', sessionId: inc.sessionId, handoffToken: token }),
  );
  await new Promise((r) => setTimeout(r, 40));

  // Yanlış token ile ele geçirme reddedilmeli
  const hijackEndP = waitMsg(popoutWs, 'session-end');
  popoutWs.send(
    JSON.stringify({ type: 'session-handoff-claim', sessionId: inc.sessionId, handoffToken: 'wrong-token-00000000' }),
  );
  await hijackEndP;

  // Doğru token ile popout penceresi oturumu devralmalı ve host şifre/onay sormadan reset almalı
  const resetP = waitMsg(hostWs, 'session-handoff-reset');
  const popRespP = waitMsg(popoutWs, 'connect-response');
  popoutWs.send(
    JSON.stringify({ type: 'session-handoff-claim', sessionId: inc.sessionId, handoffToken: token }),
  );
  const resetMsg = (await resetP) as Extract<SignalMessage, { type: 'session-handoff-reset' }>;
  const popResp = (await popRespP) as Extract<SignalMessage, { type: 'connect-response' }>;
  assert.equal(resetMsg.sessionId, inc.sessionId);
  assert.equal(resetMsg.newCallerId, popReg.id);
  assert.equal(popResp.accepted, true);
  assert.equal(popResp.permissions?.audio, false);

  popoutWs.close();
  viewerWs.close();
  hostWs.close();
  await new Promise<void>((resolve) => srv.close(() => resolve()));
});

test('AysSignalingServer: Pro ve son kullanıcı bağlantı geçmişini authMethod ve süreyle kaydeder, hassas alanları maskeler', async () => {
  const { organization } = ensureBootstrapOrganization();
  const folder = ensureFolder({ organizationId: organization.id, name: 'Log Test Müşterisi' });
  const uniq = Date.now();
  const agent = createOrganizationUser({
    organizationId: organization.id,
    email: `log-agent-${uniq}@test.local`,
    fullName: 'Mehmet Destek',
    password: 'StrongTestPassword!9',
    role: 'agent',
    allowedFolderIds: [folder.id],
  });
  const agentToken = signProToken(agent);

  const sec: SecuritySettings = {
    ipWhitelist: [],
    lanOnlyMode: false,
    publicServerUrl: '',
    githubRepoUrl: '',
    turnUrls: ['stun:stun.l.google.com:19302'],
    turnUsername: '',
    turnCredential: '',
  };
  const srv = http.createServer();
  const loggedOrgs: string[] = [];
  new AysSignalingServer(
    srv,
    { publicKey: 'AYSDESK-PUB-UNIT', publicKeyPem: '', privateKeyPem: '', createdAt: '' },
    () => sec,
    undefined,
    undefined,
    (orgId) => loggedOrgs.push(orgId),
  );
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));
  const addr = srv.address() as { port: number };
  const baseUrl = `ws://127.0.0.1:${addr.port}/ws`;

  const hostWs = new WebSocket(baseUrl);
  const viewerWs = new WebSocket(baseUrl);
  const otherWs = new WebSocket(baseUrl);

  try {

  const waitMsg = (ws: WebSocket, type: string, timeoutMs = 4000) =>
    new Promise<SignalMessage>((resolve, reject) => {
      const t = setTimeout(() => reject(new Error(`Timeout waiting for ${type}`)), timeoutMs);
      const onMsg = (raw: WebSocket.RawData) => {
        try {
          const parsed = JSON.parse(raw.toString()) as SignalMessage;
          if (parsed.type === type) {
            clearTimeout(t);
            ws.off('message', onMsg);
            resolve(parsed);
          }
        } catch {
          // ignore
        }
      };
      ws.on('message', onMsg);
    });

  const hRegP = waitMsg(hostWs, 'registered');
  const vRegP = waitMsg(viewerWs, 'registered');
  const oRegP = waitMsg(otherWs, 'registered');

  hostWs.once('open', () => hostWs.send(JSON.stringify({ type: 'register', displayName: 'Muhasebe PC' })));
  viewerWs.once('open', () => viewerWs.send(JSON.stringify({ type: 'register', displayName: 'Destek Masası' })));
  otherWs.once('open', () => otherWs.send(JSON.stringify({ type: 'register', displayName: 'Yabancı Cihaz' })));

  const hostReg = (await hRegP) as Extract<SignalMessage, { type: 'registered' }>;
  const viewerReg = (await vRegP) as Extract<SignalMessage, { type: 'registered' }>;
  await oRegP;

  upsertOrganizationDevice({
    organizationId: organization.id,
    folderId: folder.id,
    aysDeskId: hostReg.id,
    machineAlias: 'Muhasebe Sunucu',
  });

  let otherReceivedHistory = false;
  let viewerReceivedProHistory = false;
  otherWs.on('message', (raw) => {
    try {
      const m = JSON.parse(raw.toString()) as SignalMessage;
      if (m.type === 'session-history-entry') otherReceivedHistory = true;
    } catch {
      // ignore
    }
  });
  viewerWs.on('message', (raw) => {
    try {
      const m = JSON.parse(raw.toString()) as SignalMessage;
      if (m.type === 'session-history-entry') viewerReceivedProHistory = true;
    } catch {
      // ignore
    }
  });

  // 1) İzin ile bağlantı
  const inc1P = waitMsg(hostWs, 'incoming-request');
  viewerWs.send(
    JSON.stringify({
      type: 'connect-request',
      targetId: hostReg.id,
      requesterName: 'Destek Masası',
      proToken: agentToken,
    }),
  );
  const inc1 = (await inc1P) as Extract<SignalMessage, { type: 'incoming-request' }>;

  const resp1P = waitMsg(viewerWs, 'connect-response');
  hostWs.send(
    JSON.stringify({
      type: 'connect-response',
      sessionId: inc1.sessionId,
      targetId: inc1.fromId,
      accepted: true,
      authenticatedByPassword: false,
      permissions: { controlInput: true, clipboard: true, fileTransfer: true, audio: false, privacyScreen: false },
    }),
  );
  await resp1P;
  await new Promise((r) => setTimeout(r, 30));

  const hostHist1P = waitMsg(hostWs, 'session-history-entry');
  viewerWs.send(JSON.stringify({ type: 'session-end', sessionId: inc1.sessionId, targetId: hostReg.id }));
  const hostHist1 = (await hostHist1P) as Extract<SignalMessage, { type: 'session-history-entry' }>;

  assert.equal(hostHist1.entry.authMethod, 'approval');
  assert.equal(hostHist1.entry.proUserName, 'Mehmet Destek');
  assert.equal(hostHist1.entry.organizationName, organization.name);
  assert.equal(hostHist1.entry.proUserEmail, undefined);
  assert.equal(hostHist1.entry.deviceId, undefined);
  assert.equal(hostHist1.entry.organizationId, undefined);
  assert.equal(hostHist1.entry.customerFolderName, undefined);
  assert.equal(hostHist1.entry.targetAysId, hostReg.id);
  // Pro oturumu çağıran Pro kullanıcısının kişisel geçmişine düşmemeli
  assert.equal(viewerReceivedProHistory, false);

  // 2) Şifre ile bağlantı
  const inc2P = waitMsg(hostWs, 'incoming-request');
  viewerWs.send(
    JSON.stringify({
      type: 'connect-request',
      targetId: hostReg.id,
      requesterName: 'Destek Masası',
      proToken: agentToken,
    }),
  );
  const inc2 = (await inc2P) as Extract<SignalMessage, { type: 'incoming-request' }>;

  const resp2P = waitMsg(viewerWs, 'connect-response');
  hostWs.send(
    JSON.stringify({
      type: 'connect-response',
      sessionId: inc2.sessionId,
      targetId: inc2.fromId,
      accepted: true,
      authenticatedByPassword: true,
      permissions: { controlInput: true, clipboard: true, fileTransfer: true, audio: false, privacyScreen: false },
    }),
  );
  await resp2P;
  await new Promise((r) => setTimeout(r, 30));

  const hostHist2P = waitMsg(hostWs, 'session-history-entry');
  hostWs.send(JSON.stringify({ type: 'session-end', sessionId: inc2.sessionId, targetId: viewerReg.id }));
  const hostHist2 = (await hostHist2P) as Extract<SignalMessage, { type: 'session-history-entry' }>;
  assert.equal(hostHist2.entry.authMethod, 'password');

  // Başka cihazın Pro oturum geçmişi yayını almaması ve sorgusunun boş dönmesi gerekir;
  // Pro çağıran (viewerReg) kendi kişisel geçmişinde Pro çağrısını görmemelidir
  const otherHistP = waitMsg(otherWs, 'connection-history');
  otherWs.send(JSON.stringify({ type: 'get-connection-history' }));
  const otherHist = (await otherHistP) as Extract<SignalMessage, { type: 'connection-history' }>;
  assert.equal(otherReceivedHistory, false);
  assert.equal(otherHist.entries.length, 0);
  assert.equal(viewerReceivedProHistory, false);
  assert.equal(listDeviceConnectionHistory(viewerReg.id, 10).length, 0);

  // Host get-connection-history ile 2 Pro oturumunu görmeli
  const hostAllHistP = waitMsg(hostWs, 'connection-history');
  hostWs.send(JSON.stringify({ type: 'get-connection-history' }));
  const hostAllHist = (await hostAllHistP) as Extract<SignalMessage, { type: 'connection-history' }>;
  assert.ok(hostAllHist.entries.length >= 2);
  assert.equal(listDeviceConnectionHistory(hostReg.id, 10).length, 2);

  // 3) Pro olmayan normal bağlantı: hem çağıran (otherWs) hem hedef (hostWs) geçmişte görmeli
  const inc3P = waitMsg(hostWs, 'incoming-request');
  otherWs.send(
    JSON.stringify({
      type: 'connect-request',
      targetId: hostReg.id,
      requesterName: 'Kişisel İstemci',
    }),
  );
  const inc3 = (await inc3P) as Extract<SignalMessage, { type: 'incoming-request' }>;
  const resp3P = waitMsg(otherWs, 'connect-response');
  hostWs.send(
    JSON.stringify({
      type: 'connect-response',
      sessionId: inc3.sessionId,
      targetId: inc3.fromId,
      accepted: true,
      authenticatedByPassword: false,
      permissions: { controlInput: true, clipboard: true, fileTransfer: true, audio: false, privacyScreen: false },
    }),
  );
  await resp3P;
  const hostHist3P = waitMsg(hostWs, 'session-history-entry');
  const otherHist3P = waitMsg(otherWs, 'session-history-entry');
  otherWs.send(JSON.stringify({ type: 'session-end', sessionId: inc3.sessionId, targetId: hostReg.id }));
  const [hostHist3, otherHist3] = (await Promise.all([hostHist3P, otherHist3P])) as [
    Extract<SignalMessage, { type: 'session-history-entry' }>,
    Extract<SignalMessage, { type: 'session-history-entry' }>,
  ];
  assert.equal(hostHist3.entry.proUserId, undefined);
  assert.equal(otherHist3.entry.targetAysId, hostReg.id);

  // Organizasyon loglarında Pro oturumlara ait tüm metadata alanları yer almalı (normal bağlantı hariç)
  const orgLogs = listOrganizationConnectionLogs(organization.id, { targetAysId: hostReg.id });
  assert.equal(orgLogs.length, 2);
  assert.equal(orgLogs[0].authMethod, 'password');
  assert.equal(orgLogs[1].authMethod, 'approval');
  assert.equal(orgLogs[0].proUserId, agent.id);
  assert.equal(orgLogs[0].deviceAlias, 'Muhasebe Sunucu');
  assert.equal(orgLogs[0].customerFolderName, 'Log Test Müşterisi');
  assert.ok(loggedOrgs.includes(organization.id));
  } finally {
    otherWs.terminate();
    viewerWs.terminate();
    hostWs.terminate();
    srv.closeAllConnections?.();
    await new Promise<void>((resolve) => srv.close(() => resolve()));
  }
});

test('GET /api/pro/logs RBAC: yalnızca admin/owner erişebilir, agent 403 alır ve filtreler çalışır', async () => {
  const { organization } = ensureBootstrapOrganization();
  const users = listOrganizationUsers(organization.id);
  const adminUser = users.find((u) => u.role === 'owner' || u.role === 'admin')!;
  assert.ok(adminUser);

  const uniq = Date.now();
  const agentUser = createOrganizationUser({
    organizationId: organization.id,
    email: `rbac-agent-${uniq}@test.local`,
    fullName: 'Agent RBAC',
    password: 'StrongTestPassword!9',
    role: 'agent',
  });

  const adminToken = signProToken(adminUser);
  const agentToken = signProToken(agentUser);

  const app = express();
  app.use(express.json());
  registerProAndIntegrationRoutes(app, {
    getOnlinePeerIds: () => new Set<string>(),
    getPublicOrigin: () => 'http://127.0.0.1',
  });

  const srv = http.createServer(app);
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));
  try {
    const addr = srv.address() as { port: number };
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    // Yetkisiz -> 401
    const unauthRes = await fetch(`${baseUrl}/api/pro/logs`);
    assert.equal(unauthRes.status, 401);

    // Agent -> 403
    const agentRes = await fetch(`${baseUrl}/api/pro/logs`, {
      headers: { Authorization: `Bearer ${agentToken}` },
    });
    assert.equal(agentRes.status, 403);

    // Admin -> 200 ve filtreler çalışıyor
    const adminRes = await fetch(`${baseUrl}/api/pro/logs?authMethod=password`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(adminRes.status, 200);
    const adminData = (await adminRes.json()) as {
      logs: Array<{ authMethod: string }>;
      users: Array<{ id: string }>;
    };
    assert.ok(Array.isArray(adminData.logs));
    assert.ok(adminData.logs.every((l) => l.authMethod === 'password'));
    assert.ok(adminData.users.length >= 2);
  } finally {
    srv.closeAllConnections?.();
    await new Promise<void>((resolve) => srv.close(() => resolve()));
  }
});

test('proStore: dışarıdan firma kaydı izolasyonu ve default-deny klasör/cihaz ACL kuralları', async () => {
  const {
    registerProOrganization,
    ensureFolder,
    upsertOrganizationDevice,
    createOrganizationUser,
    updateOrganizationUser,
    filterWorkspaceForUser,
    listOrganizationFolders,
    listOrganizationDevices,
    canUserAccessDevice,
  } = await import('../server/src/proStore.js');

  const uniq = Date.now();
  const orgA = registerProOrganization({
    organizationName: `Firma A ${uniq}`,
    fullName: 'Patron A',
    email: `patrona-${uniq}@example.com`,
    password: 'Password123!',
  });
  const orgB = registerProOrganization({
    organizationName: `Firma B ${uniq}`,
    fullName: 'Patron B',
    email: `patronb-${uniq}@example.com`,
    password: 'Password123!',
  });
  assert.notEqual(orgA.organization.id, orgB.organization.id);

  // Firma A'da 2 müşteri klasörü ve cihazlar oluştur
  const fFull = ensureFolder({ organizationId: orgA.organization.id, name: 'Tam Yetkili Müşteri' });
  const fPartial = ensureFolder({ organizationId: orgA.organization.id, name: 'Kısmi Müşteri' });
  const devFull1 = upsertOrganizationDevice({
    organizationId: orgA.organization.id,
    folderId: fFull.id,
    aysDeskId: '711000001',
    machineAlias: 'Kasa 1',
  });
  const devPartial1 = upsertOrganizationDevice({
    organizationId: orgA.organization.id,
    folderId: fPartial.id,
    aysDeskId: '711000002',
    machineAlias: 'Muhasebe 1',
  });

  // Yeni agent default-deny: hiçbir klasör/cihaz göremez
  const agent = createOrganizationUser({
    organizationId: orgA.organization.id,
    email: `agenta-${uniq}@example.com`,
    fullName: 'Destek A',
    password: 'Password123!',
    role: 'agent',
  });

  let foldersA = listOrganizationFolders(orgA.organization.id);
  let devicesA = listOrganizationDevices(orgA.organization.id);
  let filtered = filterWorkspaceForUser(agent, foldersA, devicesA);
  assert.equal(filtered.devices.length, 0);

  // fFull'a klasör yetkisi, devPartial1'e ise tekil cihaz yetkisi ver
  const updatedAgent = updateOrganizationUser(orgA.organization.id, agent.id, {
    allowedFolderIds: [fFull.id],
    allowedDeviceIds: [devPartial1.id],
  })!;
  // Sonradan her iki klasöre de yeni cihaz eklensin
  const devFull2 = upsertOrganizationDevice({
    organizationId: orgA.organization.id,
    folderId: fFull.id,
    aysDeskId: '711000003',
    machineAlias: 'Kasa 2 (Yeni)',
  });
  const devPartial2 = upsertOrganizationDevice({
    organizationId: orgA.organization.id,
    folderId: fPartial.id,
    aysDeskId: '711000004',
    machineAlias: 'Muhasebe 2 (Yeni - Yetkisiz)',
  });

  foldersA = listOrganizationFolders(orgA.organization.id);
  devicesA = listOrganizationDevices(orgA.organization.id);
  filtered = filterWorkspaceForUser(updatedAgent, foldersA, devicesA);
  const visibleIds = filtered.devices.map((d) => d.id);

  assert.ok(visibleIds.includes(devFull1.id));
  assert.ok(visibleIds.includes(devFull2.id), 'Klasör yetkisi olan klasöre sonradan eklenen cihaz görünmeli');
  assert.ok(visibleIds.includes(devPartial1.id));
  assert.ok(!visibleIds.includes(devPartial2.id), 'Tekil cihaz yetkili klasöre yeni eklenen cihaz görünmemeli');
  assert.equal(canUserAccessDevice(updatedAgent, devPartial2, foldersA), false);

  // Firma B Firma A cihazlarını asla görmemeli
  const devicesB = listOrganizationDevices(orgB.organization.id);
  assert.equal(devicesB.length, 0);
});

test('proStore: çoklu firma izni (HostOrgConsent) ve seçici şifre senkronizasyonu', async () => {
  const {
    registerProOrganization,
    ensureOtherUnknownFolder,
    upsertOrganizationDevice,
    upsertHostOrgConsent,
    listHostOrgConsents,
    syncPasswordToConsentedOrgs,
    findOrganizationDeviceByAysDeskId,
    decryptSecret,
  } = await import('../server/src/proStore.js');

  const uniq = Date.now() + 1;
  const org1 = registerProOrganization({
    organizationName: `Destek 1 ${uniq}`,
    fullName: 'Owner 1',
    email: `o1-${uniq}@example.com`,
    password: 'Password123!',
  });
  const org2 = registerProOrganization({
    organizationName: `Destek 2 ${uniq}`,
    fullName: 'Owner 2',
    email: `o2-${uniq}@example.com`,
    password: 'Password123!',
  });

  const hostId = String(100000000 + (uniq % 899999999));
  const f1 = ensureOtherUnknownFolder(org1.organization.id);
  const f2 = ensureOtherUnknownFolder(org2.organization.id);
  upsertOrganizationDevice({
    organizationId: org1.organization.id,
    folderId: f1.id,
    aysDeskId: hostId,
    machineAlias: 'PC-1',
  });
  upsertOrganizationDevice({
    organizationId: org2.organization.id,
    folderId: f2.id,
    aysDeskId: hostId,
    machineAlias: 'PC-1',
  });

  // Kullanıcı org1'e şifre eşitleme izni versin, org2'ye vermesin
  upsertHostOrgConsent({
    aysDeskId: hostId,
    organizationId: org1.organization.id,
    allowConnect: true,
    allowPasswordSync: true,
  });
  upsertHostOrgConsent({
    aysDeskId: hostId,
    organizationId: org2.organization.id,
    allowConnect: true,
    allowPasswordSync: false,
  });

  const consents = listHostOrgConsents(hostId);
  assert.equal(consents.length, 2);

  const synced = syncPasswordToConsentedOrgs(hostId, 'YeniSifre2026!');
  assert.deepEqual(synced, [org1.organization.id]);

  const dev1 = findOrganizationDeviceByAysDeskId(org1.organization.id, hostId)!;
  const dev2 = findOrganizationDeviceByAysDeskId(org2.organization.id, hostId)!;
  assert.equal(decryptSecret(dev1.encryptedPassword), 'YeniSifre2026!');
  assert.equal(dev2.encryptedPassword, undefined);
});

test('AysSignalingServer: reverse-request ve reverse-response iki normal kullanıcı arasında bağlantıyı tersine çevirir', async () => {
  const sec: SecuritySettings = {
    ipWhitelist: [],
    lanOnlyMode: false,
    publicServerUrl: '',
    githubRepoUrl: '',
    turnUrls: ['stun:stun.l.google.com:19302'],
    turnUsername: '',
    turnCredential: '',
  };
  const srv = http.createServer();
  new AysSignalingServer(
    srv,
    { publicKey: 'AYSDESK-PUB-REV', publicKeyPem: '', privateKeyPem: '', createdAt: '' },
    () => sec,
  );
  await new Promise<void>((resolve) => srv.listen(0, '127.0.0.1', resolve));
  const addr = srv.address() as { port: number };
  const baseUrl = `ws://127.0.0.1:${addr.port}/ws`;

  const aWs = new WebSocket(baseUrl);
  const bWs = new WebSocket(baseUrl);

  try {
    const waitMsg = (ws: WebSocket, type: string, timeoutMs = 4000) =>
      new Promise<SignalMessage>((resolve, reject) => {
        const t = setTimeout(() => reject(new Error(`Timeout waiting for ${type}`)), timeoutMs);
        const onMsg = (raw: WebSocket.RawData) => {
          try {
            const parsed = JSON.parse(raw.toString()) as SignalMessage;
            if (parsed.type === type) {
              clearTimeout(t);
              ws.off('message', onMsg);
              resolve(parsed);
            }
          } catch {
            // ignore
          }
        };
        ws.on('message', onMsg);
      });

    const aRegP = waitMsg(aWs, 'registered');
    const bRegP = waitMsg(bWs, 'registered');
    aWs.once('open', () => aWs.send(JSON.stringify({ type: 'register', displayName: 'Kullanıcı A' })));
    bWs.once('open', () => bWs.send(JSON.stringify({ type: 'register', displayName: 'Kullanıcı B' })));
    const aReg = (await aRegP) as Extract<SignalMessage, { type: 'registered' }>;
    const bReg = (await bRegP) as Extract<SignalMessage, { type: 'registered' }>;

    const incP = waitMsg(bWs, 'incoming-request');
    aWs.send(JSON.stringify({ type: 'connect-request', targetId: bReg.id, requesterName: 'Kullanıcı A' }));
    const inc = (await incP) as Extract<SignalMessage, { type: 'incoming-request' }>;

    const respP = waitMsg(aWs, 'connect-response');
    bWs.send(JSON.stringify({ type: 'connect-response', sessionId: inc.sessionId, targetId: aReg.id, accepted: true }));
    await respP;

    // A -> B bağlantısında A terse çevirme isteği gönderir, B onaylar -> yeni caller B, yeni callee A olur
    const revReqP = waitMsg(bWs, 'reverse-request');
    aWs.send(JSON.stringify({ type: 'reverse-request', sessionId: inc.sessionId }));
    const revReq = (await revReqP) as Extract<SignalMessage, { type: 'reverse-request' }>;
    assert.equal(revReq.requesterId, aReg.id);

    const aStartedP = waitMsg(aWs, 'reverse-started');
    const bStartedP = waitMsg(bWs, 'reverse-started');
    bWs.send(JSON.stringify({ type: 'reverse-response', sessionId: inc.sessionId, accepted: true }));

    const [aStarted, bStarted] = (await Promise.all([aStartedP, bStartedP])) as [
      Extract<SignalMessage, { type: 'reverse-started' }>,
      Extract<SignalMessage, { type: 'reverse-started' }>,
    ];
    assert.equal(aStarted.oldSessionId, inc.sessionId);
    assert.equal(aStarted.newSessionId, bStarted.newSessionId);
    assert.equal(aStarted.newCallerId, bReg.id);
    assert.equal(aStarted.newCalleeId, aReg.id);
  } finally {
    aWs.close();
    bWs.close();
    await new Promise<void>((r) => srv.close(() => r()));
  }
});

test('proStore: telefon/KVKK kaydı ve aynı e-postanın yalnızca tek bir organizasyonda kullanılabilmesi', async () => {
  const { registerProOrganization, createOrganizationUser } = await import('../server/src/proStore.js');
  const uniq = Date.now() + 7;
  const email = `tekil-${uniq}@org.local`;

  const orgA = registerProOrganization({
    organizationName: `Org A ${uniq}`,
    fullName: 'Yetkili A',
    phone: '05551234567',
    email,
    password: 'Password123!',
    acceptedTerms: true,
  });
  assert.equal(orgA.organization.phone, '05551234567');
  assert.ok(orgA.organization.acceptedTermsAt);

  // Aynı e-postayla ikinci organizasyon açılamamalı
  assert.throws(() => {
    registerProOrganization({
      organizationName: `Org B ${uniq}`,
      fullName: 'Yetkili B',
      phone: '05559876543',
      email,
      password: 'Password123!',
      acceptedTerms: true,
    });
  }, /tek bir organizasyonda/);

  // Başka organizasyonun altında da aynı e-postayla alt kullanıcı oluşturulamamalı
  const orgC = registerProOrganization({
    organizationName: `Org C ${uniq}`,
    fullName: 'Yetkili C',
    phone: '05551112233',
    email: `orgc-${uniq}@org.local`,
    password: 'Password123!',
    acceptedTerms: true,
  });
  assert.throws(() => {
    createOrganizationUser({
      organizationId: orgC.organization.id,
      email,
      fullName: 'Kopya Kullanıcı',
      password: 'Password123!',
      role: 'agent',
    });
  }, /tek bir organizasyonda/);
});

test('proStore: deleteProAccount şifre doğrular, agent kendini ve owner tüm organizasyonu kalıcı siler', async () => {
  const {
    registerProOrganization,
    createOrganizationUser,
    deleteProAccount,
    verifyProUserPassword,
    listOrganizationUsers,
    getOrganizationById,
  } = await import('../server/src/proStore.js');

  const uniq = Date.now() + 99;
  const ownerEmail = `del-owner-${uniq}@org.local`;
  const agentEmail = `del-agent-${uniq}@org.local`;

  const org = registerProOrganization({
    organizationName: `Silinecek Org ${uniq}`,
    fullName: 'Owner',
    phone: '05550001122',
    email: ownerEmail,
    password: 'StrongPass!1',
    acceptedTerms: true,
  });

  const agent = createOrganizationUser({
    organizationId: org.organization.id,
    email: agentEmail,
    fullName: 'Agent',
    password: 'AgentPass!1',
    role: 'agent',
  });

  // Şifre doğrulama
  assert.equal(verifyProUserPassword(org.organization.id, agent.id, 'WrongPass'), false);
  assert.equal(verifyProUserPassword(org.organization.id, agent.id, 'AgentPass!1'), true);

  // Agent organizasyonu silemez (yalnızca kurucu silebilir)
  assert.throws(
    () => deleteProAccount(org.organization.id, agent.id, 'AgentPass!1', 'organization'),
    /yalnızca kurucu/,
  );

  // Başka aktif kullanıcı varken owner tek başına sadece kendi hesabını pasife alamaz
  assert.throws(
    () => deleteProAccount(org.organization.id, org.user.id, 'StrongPass!1', 'account'),
    /başka aktif kullanıcılar/,
  );

  // Hatalı şifre reddedilmeli
  assert.throws(() => deleteProAccount(org.organization.id, agent.id, 'WrongPass', 'account'), /Şifre hatalı/);

  // Agent hesabını sildiğinde kayıt silinmez, pasife alınır (isActive=false), organizasyon kalır
  const resAgent = deleteProAccount(org.organization.id, agent.id, 'AgentPass!1', 'account');
  assert.equal(resAgent.deletedOrganization, false);
  const usersAfterAgent = listOrganizationUsers(org.organization.id);
  assert.equal(usersAfterAgent.length, 2);
  const deactivatedAgent = usersAfterAgent.find((u) => u.id === agent.id);
  assert.equal(deactivatedAgent?.isActive, false);
  assert.ok(getOrganizationById(org.organization.id));

  // Owner organizasyonu sildiğinde organizasyon ve kullanıcıları kalıcı silinir, e-posta tekrar serbest kalır
  const resOwner = deleteProAccount(org.organization.id, org.user.id, 'StrongPass!1', 'organization');
  assert.equal(resOwner.deletedOrganization, true);
  assert.equal(getOrganizationById(org.organization.id), null);
  assert.equal(listOrganizationUsers(org.organization.id).length, 0);

  const reCreated = registerProOrganization({
    organizationName: `Yeni Org ${uniq}`,
    fullName: 'Owner 2',
    phone: '05550001122',
    email: ownerEmail,
    password: 'StrongPass!2',
    acceptedTerms: true,
  });
  assert.equal(reCreated.user.email, ownerEmail);
});

test('proStore: service link installType ve canUseSavedPassword yetkisi', async () => {
  const {
    registerProOrganization,
    createOrganizationUser,
    updateOrganizationUser,
    createProEnrollLink,
    findEnrollLinkByCodeAnyTime,
    ensureFolder,
  } = await import('../server/src/proStore.js');

  const uniq = Date.now() + 177;
  const org = registerProOrganization({
    organizationName: `Servis Org ${uniq}`,
    fullName: 'Owner',
    phone: '05551112233',
    email: `srv-owner-${uniq}@org.local`,
    password: 'StrongPass!1',
    acceptedTerms: true,
  });

  const agent = createOrganizationUser({
    organizationId: org.organization.id,
    email: `srv-agent-${uniq}@org.local`,
    fullName: 'Agent',
    password: 'AgentPass!1',
    role: 'agent',
  });
  assert.equal(Boolean(agent.canUseSavedPassword), false);

  const updated = updateOrganizationUser(org.organization.id, agent.id, {
    canUseSavedPassword: true,
  });
  assert.equal(updated?.canUseSavedPassword, true);

  const folder = ensureFolder({ organizationId: org.organization.id, name: 'Sunucular' });
  const srvLink = createProEnrollLink({
    organizationId: org.organization.id,
    folderId: folder.id,
    customerName: folder.name,
    machineAlias: 'DB-SRV-01',
    installType: 'service',
  });
  assert.equal(srvLink.installType, 'service');
  assert.equal(findEnrollLinkByCodeAnyTime(srvLink.code)?.installType, 'service');
});

test('proStore: superadmin rolü, admin yetkilerinin kaldırılabilmesi ve silme koruması', async () => {
  const {
    registerProOrganization,
    createOrganizationUser,
    updateOrganizationUser,
    deleteOrganizationUser,
    resolveUserPermissions,
  } = await import('../server/src/proStore.js');

  const uniq = Date.now() + 288;
  const org = registerProOrganization({
    organizationName: `SuperAdmin Org ${uniq}`,
    fullName: 'Owner',
    phone: '05552223344',
    email: `sa-owner-${uniq}@org.local`,
    password: 'StrongPass!1',
    acceptedTerms: true,
  });

  const superAdmin = createOrganizationUser({
    organizationId: org.organization.id,
    email: `sa-${uniq}@org.local`,
    fullName: 'Super Admin',
    password: 'StrongPass!2',
    role: 'superadmin',
  });
  assert.equal(resolveUserPermissions(superAdmin).canManagePermissions, true);
  assert.equal(deleteOrganizationUser(org.organization.id, superAdmin.id), false);

  const adminUser = createOrganizationUser({
    organizationId: org.organization.id,
    email: `adm-${uniq}@org.local`,
    fullName: 'Admin',
    password: 'StrongPass!3',
    role: 'admin',
  });
  assert.equal(resolveUserPermissions(adminUser).canUseSavedPassword, true);

  const restrictedAdmin = updateOrganizationUser(org.organization.id, adminUser.id, {
    permissions: { canUseSavedPassword: false, canConnectServices: false },
  });
  assert.ok(restrictedAdmin);
  const perms = resolveUserPermissions(restrictedAdmin!);
  assert.equal(perms.canUseSavedPassword, false);
  assert.equal(perms.canConnectServices, false);
  assert.equal(perms.canViewLogs, true);
});
