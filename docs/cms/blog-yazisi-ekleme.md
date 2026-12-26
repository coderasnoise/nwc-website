# Blog yazısı nasıl eklenir (klinik ekibi için)

1. `https://northwesternclinic.com/admin/` adresini aç ve **Login with GitHub** düğmesine bas. (GitHub hesabın repoya davet edilmiş olmalı.)
2. Sol menüden **Blog posts (EN)** seç, sağ üstten **New Blog post**.
3. **Topic** listesinden yazının konusunu seç (zorunlu). Yazı, o konunun sayfasında (`/blog/topic/...`) ve /blog sekmelerinde görünür. Bir konu, ilk yayınlanmış yazısı çıkınca otomatik olarak sitede belirir. Başlık, kısa açıklama (Google'da görünür, en fazla yaklaşık 160 karakter), tarih ve metni gir. Kapak görseli eklersen **görsel açıklamasını** da mutlaka yaz.
4. **Draft (hidden on the site)** kutusu açıksa yazı sitede görünmez. Yayına hazır olunca kapat.
5. Üstten **Save**, sonra durumu **In review**'a, doktor onayladıktan sonra **Ready**'e al ve **Publish** de. Yayına çıkması 1-3 dakika sürer.
6. Tıbbi içerikte doktor onayı olmadan yayınlama. Fiyat yazma.

Not: Yazılar sadece İngilizce. Düzenleme yaptıysan "Last updated" tarihini güncelle.

## Tek seferlik kurulum (Batuğ)
- GitHub > Settings > Developer settings > OAuth Apps > New: Homepage `https://northwesternclinic.com`, Callback `https://northwesternclinic.com/api/callback`.
- Hostinger hPanel > Node.js uygulaması > Environment variables: `GITHUB_OAUTH_ID`, `GITHUB_OAUTH_SECRET`, `ADMIN_ORIGIN=https://northwesternclinic.com`. Uygulamayı yeniden başlat.
- Yazı ekleyecek kişileri `northwesternclinic/nwc-website` reposuna Write yetkisiyle davet et.
