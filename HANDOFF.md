# HANDOFF — Dự Án W7: Website Nội Thất Đức Minh (Preview First → WordPress)

Tài liệu tổng kết toàn bộ ngữ cảnh, cấu trúc mã nguồn, dữ liệu, quyết định thiết kế, quy trình deploy và lộ trình chuyển đổi WordPress cho thư mục `W7`, giúp các phiên làm việc (session) sau nắm bắt nhanh và tiếp tục phát triển liền mạch.

---

## 1. Tổng Quan Dự Án

- **Thư mục làm việc:** `e:\work\Yen\WorkMore\AProjects\WP\W7`
- **Mục tiêu:** Xây dựng website giới thiệu công ty & trưng bày danh mục sản phẩm nội thất dưới dạng bản xem trước tĩnh (`preview.html` + `assets/`), làm cơ sở chuyển đổi sang **WordPress Theme** ở giai đoạn tiếp theo (đồng nhất mô hình với `W6`).
- **Ảnh thiết kế tham chiếu gốc:** `https://minhduongads.com/wp-content/uploads/2026/09/noi-tha-anh-phat-hcm.png`
- **Website đang chạy (Netlify Production):** https://wp-interior1.netlify.app *(tự động rewrite `/` → `/preview.html`)*
- **GitHub Repository:** https://github.com/vndevlover/wp-interior1 *(nhánh `main`, commit mới nhất: `f39e26e`)*
- **Netlify Project / Site ID:** `wp-interior1` / `4d1cd2b8-54e6-4d78-92d9-0c10de5bb749` (Team slug: `vndevlover`)
- **Deploy ID mới nhất:** `6b179714204aa54483882fef`

---

## 2. Thông Tin Doanh Nghiệp & Ràng Buộc Nội Dung (QUAN TRỌNG)

> Toàn bộ địa chỉ kho, số điện thoại, Zalo, email và MST là **dữ liệu giả lập minh họa** (tương tự quy ước của `W6`). Các session sau cần giữ đúng các quy tắc người dùng đã chốt:

| Hạng mục | Giá trị đã chốt | Ghi chú / Ràng buộc |
|---|---|---|
| **Tên thương hiệu** | **Nội Thất Đức Minh** (`ĐỨC MINH`) | Đã đổi từ tên nháp ban đầu sang **Đức Minh** trên toàn bộ giao diện, logo, badge thẻ sản phẩm, mã SKU (`DM-*`), mã đơn hàng (`DM-202608`), modal & tài liệu |
| **Tên pháp lý** | Công ty TNHH Thương Mại Nội Thất Đức Minh | MST giả lập: `0109482715` (cấp ngày `15/06/2021`) |
| **Kho miền Nam – TP. HCM** | `Số 128 Đường Liên Phường, Phường Phước Long, TP. Hồ Chí Minh` | **Không dùng** Phường Hiệp Bình Phước và **không ghi Quận** |
| **Kho miền Bắc – Hà Nội** | `Số 96 Phố Trung Kính, Phường Yên Hòa, TP. Hà Nội` | **Không dùng** Định Công/Hoàng Mai và **không ghi Quận** |
| **Hotline / Zalo** | `0982 645 819` – `0934 712 508` – `0916 538 240` | Dữ liệu giả lập |
| **Email** | `lienhe@noithatducminh.vn` | Dữ liệu giả lập |
| **Giờ hoạt động** | `7:30 – 18h00 (T2–CN)` | Hiển thị ở cột 1 Footer |
| **Chân trang (Footer)** | `Thiết kế & Sản xuất nội thất trực tiếp tại xưởng — Giao lắp tận nơi toàn quốc` | **Cấm hiển thị** dòng `"Sẵn sàng tích hợp WordPress & WooCommerce"` trên giao diện người dùng |

---

## 3. Cấu Trúc Thư Mục `W7`

```text
W7/
├── preview.html          # Trang chủ đầy đủ section, 40 sản phẩm, slider, modal & cart drawer
├── index.html            # Redirect tức thì sang ./preview.html (đồng bộ quy ước W1–W6)
├── netlify.toml          # Publish ".", rewrite "/" -> "/preview.html" (200), cache /assets/*
├── .gitignore            # Loại trừ .netlify, .env, node_modules/, *.log
├── .netlify/state.json   # Liên kết cục bộ tới siteId Netlify (không commit lên Git)
├── README.md             # Giới thiệu nhanh cấu trúc dự án
├── HANDOFF.md            # File tổng kết bàn giao này
└── assets/
    ├── css/
    │   └── style.css     # Hệ thống biến màu, animation, slider, modal, responsive (1160/960/600px)
    ├── js/
    │   └── main.js       # Toàn bộ logic tương tác thuần Vanilla JS (không phụ thuộc framework)
    └── images/           # 52 ảnh JPEG sắc nét tải từ Unsplash & lưu cục bộ (không hotlink)
        ├── hero-office-1.jpg, hero-office-2.jpg, hero-cafe-3.jpg, hero-gaming-4.jpg
        ├── chair-01.jpg .. chair-10.jpg    (10 ảnh Ghế văn phòng, 700×700)
        ├── desk-01.jpg .. desk-10.jpg      (10 ảnh Bàn văn phòng, 700×700)
        ├── cafe-01.jpg .. cafe-10.jpg      (10 ảnh Cafe & Sân vườn, 700×700)
        ├── gaming-01.jpg .. gaming-10.jpg  (10 ảnh Bàn ghế Gaming, 700×700)
        └── proj-01.jpg .. proj-08.jpg      (8 ảnh Dự án, Tin tức & Video, 1000×660)
```

---

## 4. Hệ Thống Thiết Kế & Các Khối Giao Diện (Đã Chia Chuẩn WordPress Template Parts)

### Bảng màu & Typography (`assets/css/style.css`)
- **Primary Navy:** `#0052A3` (`--ap-navy`), Navy đậm `#003B77` / `#002A58`
- **Accent Sky Blue:** `#198CE6` (`--ap-sky`) — nút pill tab active, nút `Thêm vào giỏ hàng`, `XEM TẤT CẢ ›`, icon tròn hỗ trợ
- **Promo / Hotline Red:** `#D91E2A` (`--ap-red`) — huy hiệu giảm giá (`-7%` → `-51%`), giá khuyến mãi, số Hotline, 4 huy hiệu cam kết hình sao
- **Surface:** Trắng `#FFFFFF` xen kẽ xám băng `#F4F6F9` (`Góc báo chí`, `Video Clip`) & xanh nhạt `#F3F7FC` (`Dự án tiêu biểu`)
- **Fonts:** `Be Vietnam Pro` (chính) + `Dancing Script` (chữ nghệ thuật `"Giá trị"` ở Hero Slide 1)

### Danh sách các Section trong `preview.html` (từ trên xuống dưới)
1. **`header.php`:**
   - Thanh tiện ích trên cùng (Thông báo tổng kho HN/HCM, link nhanh, chuyển ngôn ngữ EN/VN).
   - Header chính: Logo tam giác SVG `NỘI THẤT ĐỨC MINH`, **ô tìm kiếm sản phẩm trực tiếp** (có dropdown gợi ý & click mở Quick View), cụm `Thanh toán khi nhận hàng`, `Tra cứu đơn hàng`, `Hotline 0982 645 819`.
   - Thanh danh mục Navy dính đỉnh (`sticky`) + nút Giỏ hàng có badge đếm sống + nút Menu Mobile Drawer.
2. **`section-hero-slider.php` (Hero Slider 4 Slide):**
   - **Slide 1 (Signature):** Cắt chéo trắng/xanh/đỏ đúng phong cách thiết kế mẫu (`KIẾN TẠO / KHÔNG GIAN NÂNG TẦM / Giá trị`), 4 trụ cột icon, dải băng `NỘI THẤT ĐỨC MINH` và dải Hotline + địa chỉ Hà Nội phía dưới.
   - **Slide 2–4:** Văn phòng công thái học 2026, Cafe & Sân vườn đẳng cấp, Góc Gaming & Workstation chuẩn Pro.
   - Hiệu ứng: Ken Burns zoom nền, chữ xuất hiện so le (`ap-stagger`), thanh progress bar tự động chạy 6s, tạm dừng khi hover, vuốt cảm ứng (touch swipe).
3. **`section-trust-badges.php`:** 4 cam kết với huy hiệu dấu tích đỏ viền răng cưa xoay nhẹ khi hover.
4. **4 Khu vực Danh mục Sản phẩm (Lưới 5 cột × 2 hàng = 40 sản phẩm):**
   - `#ghe-van-phong` (**GHẾ VĂN PHÒNG**): Tabs `GHẾ XOAY`, `GHẾ CHÂN QUỲ`, `GHẾ GIÁM ĐỐC`, `GHẾ XẾP`.
   - `#ban-van-phong` (**BÀN VĂN PHÒNG**): Tabs `BÀN LÀM VIỆC CHÂN SẮT`, `BÀN GIÁM ĐỐC`, `BÀN HỌP VĂN PHÒNG`, `BÀN LÀM VIỆC GỖ`.
   - `#cafe-san-vuon` (**CAFE VÀ SÂN VƯỜN**): Tabs `GHẾ CAFE TIẾP KHÁCH`, `BÀN CAFE TIẾP KHÁCH`, `BỘ BÀN CAFE TIẾP KHÁCH`, `BÀN GHẾ SÂN VƯỜN`.
   - `#ban-ghe-gaming` (**BÀN GHẾ GAMING**): Tabs `BÀN GAMING`, `GHẾ GAMING` (có 2 mẫu `Giá: Liên hệ` + nút `ĐỌC TIẾP` đúng mẫu).
   - Mỗi thẻ lưu metadata qua `data-*` (`data-id`, `data-name`, `data-category`, `data-subcat`, `data-price`, `data-old-price`, `data-discount`, `data-img`, `data-specs`) để JS tự động index phục vụ Search, Filter, Quick View & Cart.
5. **`section-projects-slider.php` (`#du-an-thuc-te`):** 4 ô số liệu chạy đếm (`12+`, `4.800+`, `2 Kho`, `24 Tháng`) + Slider 6 dự án thực tế có Lightbox xem lớn.
6. **`section-press.php` (`#goc-bao-chi`):** Carousel 6 đầu báo (`CafeF`, `Báo Mới`, `VnExpress`, `Tuổi Trẻ Online`, `Dân Trí`, `VietNamNet`) với logo SVG sắc nét & modal tóm tắt bài viết.
7. **`section-news.php` (`#tin-tuc`):** Lưới 4 bài viết kiến thức nội thất kèm modal đọc chi tiết.
8. **`section-videos.php` (`#video-clip`):** Carousel 6 video thực tế với nút Play phát sáng & lightbox mô phỏng trình chiếu.
9. **`footer.php` (`#lien-he`):** Nền Navy 4 cột: Logo + Mạng xã hội + Giờ hoạt động | Thông tin pháp lý & 2 Tổng kho HCM/HN | 5 Chính sách (mở modal chi tiết) | Bản đồ OpenStreetMap nhúng khu vực Phường Phước Long + nút `Mở trong Maps`.
10. **Tiện ích nổi & Hộp thoại:** Thanh tiến độ đọc trang trên đỉnh, chấm điều hướng mục bên trái (`.ap-side-dots`), cụm Zalo / Hotline / Lên đầu trang bên phải, Giỏ hàng trượt (`.ap-drawer`, lưu `localStorage` key `ap_w7_cart`, form đặt hàng nhanh demo), Modal tra cứu đơn hàng (`DM-202608`), Toast thông báo.

---

## 5. Lịch Sử Commit & Kiểm Thử Đã Thực Hiện

| Commit | Nội dung |
|---|---|
| `15b962d` | Khởi tạo toàn bộ `W7` (`preview.html`, `index.html`, `style.css`, `main.js`, `netlify.toml`, `README.md`, 52 ảnh cục bộ) |
| `9525d42` | Đổi toàn bộ thương hiệu sang **Nội Thất Đức Minh** (`ĐỨC MINH`, `DM-*`, `noithatducminh.vn`) và cập nhật địa chỉ 2 kho sang Phường Phước Long (TP. HCM) & Phường Yên Hòa (TP. Hà Nội), bỏ chữ "Quận" |
| `5930a9c` | Bỏ dòng chữ `"Sẵn sàng tích hợp WordPress & WooCommerce"` khỏi footer và dọn thông báo chuyển ngôn ngữ trong `main.js` |
| `f39e26e` | Tinh chỉnh khoảng cách chấm phân trang Hero Slider (`bottom: 56px`), padding ngang Hero Slides 2–4 (`68px`) tránh mũi tên đè chữ, và tăng khoảng đệm đáy giỏ hàng (`64px`) + cụm nút nổi (`66px`) tránh đè huy hiệu Netlify |

### Kết quả kiểm thử trực quan trên bản live (`https://wp-interior1.netlify.app`, `1440×900`)
- HTTP `200 OK`, **0 lỗi Console**, **0 request mạng lỗi**.
- Tất cả ảnh hiển thị hợp lệ, không vỡ ảnh.
- Đã test thành công: chuyển slide Hero, lọc tab `GHẾ GIÁM ĐỐC` (lọc 10 → 3 sản phẩm), thêm sản phẩm vào giỏ hàng, mở Cart Drawer kiểm tra tổng tiền `4.200.000 ₫`, xác nhận đúng thương hiệu Đức Minh, đúng địa chỉ 2 kho mới và không còn chữ WordPress/WooCommerce.

---

## 6. Lưu Ý Kỹ Thuật Khi Làm Việc & Deploy Ở Môi Trường Máy Này (Windows + Fortinet Proxy)

Các session sau sẽ tiết kiệm rất nhiều thời gian nếu tuân theo đúng các lưu ý đã kiểm chứng trên máy người dùng:

1. **Proxy hệ thống:** Máy chạy sau proxy `http://10.53.120.1:8080` (`Fortinet-Proxy/1.0`).
2. **PowerShell Execution Policy:** `npx.ps1` bị chặn; luôn gọi **`npx.cmd`** thay vì `npx`.
3. **Push GitHub không bị treo credential prompt:**
   - Tài khoản `gh` đang đăng nhập sẵn: `vndevlover`.
   - Khi push qua HTTPS nên dùng HTTP/1.1 và header token tạm thời (không lưu token vào `.git/config`):
     ```powershell
     $env:GIT_TERMINAL_PROMPT="0"
     $tok = (gh auth token)
     $b64 = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("x-access-token:$tok"))
     git -C e:\work\Yen\WorkMore\AProjects\WP\W7 -c credential.helper= -c http.extraheader="Authorization: Basic $b64" -c http.version=HTTP/1.1 -c http.postBuffer=524288000 push origin main
     ```
4. **Deploy cập nhật lên Netlify (`wp-interior1`):**
   - `netlify-cli` cục bộ chưa đăng nhập, nhưng **Netlify MCP (`netlify_netlify`)** đã kết nối sẵn với team `vndevlover`.
   - Bước 1: Gọi MCP tool `netlify-deploy-services-updater` với `{ operation: "deploy-site", params: { siteId: "4d1cd2b8-54e6-4d78-92d9-0c10de5bb749" } }` để lấy `--proxy-path` mới.
   - Bước 2: Chạy trong thư mục `W7` với biến proxy cho Node 22 `fetch`:
     ```powershell
     $env:NODE_USE_ENV_PROXY="1"
     $env:NODE_TLS_REJECT_UNAUTHORIZED="0"
     Set-Location e:\work\Yen\WorkMore\AProjects\WP\W7
     & npx.cmd -y @netlify/mcp@latest --site-id 4d1cd2b8-54e6-4d78-92d9-0c10de5bb749 --proxy-path "<PROXY_URL_FROM_MCP>"
     ```
   - Lưu ý: Giữ `.netlify` trong `.gitignore` (đã thiết lập sẵn).

---

## 7. Gợi Ý Việc Tiếp Theo (Cho Các Session Sau)

1. **Thay ảnh sản phẩm thật (nếu khách hàng cung cấp):** Các ảnh đang dùng là ảnh stock Unsplash chất lượng cao; có thể thay trực tiếp file cùng tên trong `W7/assets/images/` (ví dụ `chair-09.jpg` cho `DM-GD12`, `desk-06.jpg` cho `BLV34` nếu muốn ảnh cận cảnh sản phẩm tách nền trắng hơn nữa).
2. **Chuyển đổi sang WordPress + WooCommerce:**
   - Tách từng khối `<!-- WP TEMPLATE PART: ... -->` trong `preview.html` thành `header.php`, `footer.php` và các file trong `template-parts/`.
   - Enqueue trực tiếp `assets/css/style.css` và `assets/js/main.js` trong `functions.php`.
   - Chuyển 4 nhóm sản phẩm sang WooCommerce Product Categories (`ghe-van-phong`, `ban-van-phong`, `cafe-san-vuon`, `ban-ghe-gaming`) và nối nút `Thêm vào giỏ hàng` với WooCommerce AJAX Add-to-Cart / Mini-Cart.
   - Chuyển Hero Slider, Hotline, địa chỉ 2 kho HN/HCM, Góc báo chí và Video Clip sang ACF Options / Custom Post Types.
   - Bổ sung `docker-compose.yml` khi cần chạy WordPress cục bộ (tham khảo cấu trúc `W1`–`W5`).
