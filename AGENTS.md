# AysDesk — Mühendislik Anayasası ve Geliştirme Döngüsü (`AGENTS.md`)

Bu belge `AlacaSoftware/aysdesk` (ve bağlı `AlacaSoftware/aysdesk-web`, `AlacaSoftware/aysdesk-mobile`) üzerinde çalışan tüm geliştiriciler ve yapay zekâ ajanları için bağlayıcı kuralları içerir.

---

## 1. Depo Yapısı ve Senkronizasyon

- **`AlacaSoftware/aysdesk`** (`PUBLIC`): Signaling/Pro sunucusu (`server/`), ortak tipler (`shared/`), masaüstü istemci (`desktop/` — React + Vite + Tauri/Electron), gömülü web (`web/`).
- **`AlacaSoftware/aysdesk-web`** (`PRIVATE`): `aysdesk.com` canlı web uygulaması ve pazarlama sitesi.
- **`AlacaSoftware/aysdesk-mobile`** (`PRIVATE`): React Native (Expo) iOS/Android istemcisi.

### Ortak Dosya Kuralları
- `aysdesk/shared/src/index.ts` değiştiğinde `aysdesk-web/src/shared/index.ts` ile birebir senkronize edilmelidir.
- `ProWorkspacePage.tsx` ve `WebViewerTab.tsx` değişiklikleri `aysdesk-web`, `aysdesk/web` ve (`ProWorkspacePage.tsx` için) `aysdesk/desktop` arasında senkronize tutulmalıdır.
- `aysdesk/web` içinde import `@aysdesk/shared`, `aysdesk-web` içinde `../shared` olarak kalmalıdır.

---

## 2. Zorunlu Geliştirme Döngüsü (Issue → Branch → Test → PR → Review → Merge → Actions)

Her yeni özellik veya hata düzeltmesi **kesinlikle** şu sırayla yürütülür:

1. **GitHub Issue Aç:**
   - Bildirilen her sorun veya talep için işe başlamadan önce ilgili repoda `gh issue create` ile bir Issue açılır.
2. **`main` Son Halinden `feature/*` Branch Aç:**
   - Önce `git checkout main && git pull origin main` ile güncel `main` alınır.
   - Her küçük issue için ayrı branch açılmaz; **ilişkili toplu işler veya tek büyük özellik** için `feature/<kisa-aciklayici-ad>` (örn. `feature/pro-easy-mode`, `feature/mobile-cursor-fix`) dalı açılır.
   - Doğrudan `main` dalına commit/push **yapılmaz**.
3. **Geliştirme ve Zorunlu Doğrulama Kapıları:**
   - `aysdesk`: `npm test` (tüm testler geçmeli) + `npm run build:all` (`server` tsc + `web` tsc/vite/prerender + `desktop` `tsc --noEmit`/vite/electron).
   - `aysdesk-web`: `npm run build` (`tsc && vite build && prerender`).
   - `aysdesk-mobile`: `npm run typecheck && npm test`.
   - Yeni davranışlar veya hata düzeltmeleri için `tests/aysdesk.test.ts` / `tests/protocol.test.ts` altında birim testi eklenir.
4. **Branch'e Push ve Pull Request Aç:**
   - Değişiklikler `feature/*` dalına pushlanır ve `gh pr create` ile `main` hedefli PR açılır.
   - PR gövdesinde ilgili tüm issue'lar `Closes #<no>` biçiminde referanslanır.
5. **PR İnceleme ve `AGENTS.md` Uyumluluk Kontrolü (Zorunlu Kapı):**
   - Her PR merge edilmeden önce aşağıdaki kontrol listesine göre satır satır incelenir:
     - [ ] Yalnızca görev kapsamındaki dosyalar değiştirilmiş, gereksiz/artık dosya yok.
     - [ ] Bölüm 3 (Güvenlik & Çoklu Kiracı İzolasyonu) kurallarının tamamı sağlanıyor.
     - [ ] Bölüm 4 (Mimari & UI Kalitesi) kurallarına tam uyum var.
     - [ ] Tüm testler ve `tsc` dahil derlemeler son düzenleme sonrasında çalıştırılıp geçti.
   - **%100 emin olunmayan hiçbir PR merge edilmez.** Eksik veya riskli nokta varsa önce düzeltilir.
6. **Merge ve `main` Üzerinden Actions / Release:**
   - PR yalnızca inceleme %100 onaylandığında `main` dalına merge edilir.
   - Sunucu/Web deploy ve masaüstü release (`git tag vX.Y.Z && git push origin vX.Y.Z`) yalnızca `main` üzerinden başlatılır.

---

## 3. Güvenlik ve Çoklu Kiracı (Multi-Tenant) Kuralları

- **Sırlar ve Kimlik Bilgileri:** Kaynak kodda hardcoded varsayılan yönetici şifresi, API anahtarı veya TURN secret bulundurulmaz; tüm hassas ayarlar ortam değişkenlerinden (`env`) okunur.
- **Şifre Saklama:** Kullanıcı şifreleri `scryptSync` + `timingSafeEqual` ile, cihaz gözetimsiz erişim şifreleri sunucuda `AES-256-GCM` ile şifrelenerek saklanır.
- **Çoklu Kiracı İzolasyonu:** Tüm Pro klasör, cihaz, log ve `enroll-link` sorgu/mutasyonlarında `organizationId` filtresi zorunludur. Hiçbir organizasyon başka bir organizasyonun link/cihaz/log kaydını okuyamaz veya üzerine yazamaz.
- **Default-Deny ACL (Alt Kullanıcı Yetkilendirmesi):** `agent` rolündeki alt kullanıcılar varsayılan olarak hiçbir klasör/cihaza erişemez; yalnızca `allowedFolderIds` (klasör + alt klasör + gelecek cihazlar) veya `allowedDeviceIds` (yalnız seçili cihazlar) kapsamında izin verilen cihazlara bağlanabilir.
- **Son Kullanıcı Çoklu Firma İzni (`HostOrgConsent`):** Destek firmasının şifre eşitleme ve doğrudan şifreli erişim yetkisi son kullanıcının firma bazlı onayına (`allowConnect`, `allowPasswordSync`) bağlıdır.
- **Signaling & Oturum Güvenliği:**
  - `register` sırasında aktif ve farklı IP'li çevrimiçi bir cihazın 9 haneli ID'si devralınamaz.
  - `connect-response`, `webrtc-*`, `reverse-*`, `session-end` mesajlarında gönderenin ilgili oturumun parçası (`callerId`/`calleeId`) olduğu doğrulanır.
  - `submit-password` üzerinde oturum başına brute-force kilidi uygulanır.
- **SSRF ve Timeout:** Webhook ve entegrasyon `fetch` çağrılarında özel IP / loopback / metadata engellemesi (`validateWebhookUrl`) ve `AbortController` zaman aşımı zorunludur.
- **XSS Koruması:** Yönetim/admin arayüzlerinde kullanıcı girdisi `innerHTML` ile basılmaz (`textContent` veya React JSX kullanılır).

---

## 4. Mimari, Tip Güvenliği ve UI Kuralları

- **TypeScript Zorunluluğu:** `desktop` dahil tüm paketlerde `tsc --noEmit` hatasız geçmelidir (runtime `ReferenceError` ile beyaz ekran oluşmasını önlemek için `desktop/package.json` `build` scriptinde `tsc --noEmit` zorunludur).
- **Tekrarı Önleme & Modülerlik:** Ortak protokol tipleri `@aysdesk/shared` üzerinden paylaşılır; tekrar eden mantık yardımcı fonksiyonlara ayrılır.
- **UI & Tema Tutarlılığı:**
  - Marka ve geliştirici adı tüm arayüz ve metinlerde **AYS Yazılım** / **AysDesk** olarak kullanılır (eski marka adları eklenmez).
  - Masaüstü uygulamasında `.ds-*` sınıfları (`desktop/src/index.css`) tanımlı ve aydınlık/karanlık temayla uyumludur.
  - 9 haneli adresler ve işlem butonları tablolarda `whitespace-nowrap` ile tek satırda tutulur.
  - Masaüstü Ayarlar ekranı sol offcanvas çekmecesi olarak çalışır; Engellenen Cihazlar ve Kurumsal Erişim Yetkileri ayrı modallarda yönetilir.

---

## 5. Raporlama ve Doğruluk İlkesi

- Yalnızca bu oturumda bizzat okunan dosyalardaki sembol adları, davranışlar ve son düzenlemeden sonra çalıştırılıp gözlemlenen test/derleme sonuçları raporlanır.
- Çalıştırılmamış bir test veya tahmin edilen bir davranış kesinlikle doğrulanmış gibi sunulmaz.
