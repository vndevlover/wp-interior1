# W7 — Website Giới Thiệu & Catalog Nội Thất Đức Minh (Preview First)

Trang web giới thiệu và trưng bày sản phẩm cho **Công ty TNHH Thương Mại & Sản Xuất Nội Thất Đức Minh**, xây dựng theo mô hình **HTML/CSS/JS tĩnh xem trước (`preview.html`)**, phân tách rõ bố cục thành phần chuẩn để dễ dàng chuyển đổi sang **WordPress + WooCommerce** sau này.

> **Lưu ý dữ liệu giả lập:** Thông tin Địa chỉ kho/văn phòng, Hotline, Zalo, Email và Mã số thuế hiển thị trong bản xem trước là dữ liệu minh họa giả lập.

## Cấu trúc thư mục
- `preview.html` — Trang chủ xem trước đầy đủ hiệu ứng, bộ lọc sản phẩm, các slide ảnh & giỏ hàng tương tác.
- `index.html` — Tự động điều hướng sang `preview.html` (đồng nhất quy ước với W1–W6).
- `netlify.toml` — Cấu hình publish & rewrite `/` sang `/preview.html` khi deploy Netlify.
- `assets/css/style.css` — Hệ thống Design Tokens (Navy `#0052A3`, Cerulean `#198CE6`, Crimson `#D91E2A`), hiệu ứng chuyển động mượt mà và responsive đa thiết bị.
- `assets/js/main.js` — Hero Slider, Project Gallery Slider, Press & Video Carousels, tìm kiếm tức thì, lọc tab danh mục, Quick View Modal, Giỏ hàng trượt (Cart Drawer), Tra cứu đơn hàng & Scroll Reveal.
- `assets/images/` — Bộ ảnh nội thất văn phòng, bàn ghế làm việc, cafe sân vườn & gaming sắc nét được tối ưu cục bộ.

## Lộ trình chuyển đổi sang WordPress sau này
Mã nguồn `preview.html` đã được đánh dấu từng phần theo chuẩn WordPress Template Parts (`header.php`, `section-hero-slider.php`, `section-trust-badges.php`, `section-products-office-chairs.php`, `section-products-office-desks.php`, `section-products-cafe-garden.php`, `section-products-gaming.php`, `section-projects-slider.php`, `section-press.php`, `section-news.php`, `section-videos.php`, `footer.php`):
1. Enqueue trực tiếp `assets/css/style.css` và `assets/js/main.js` trong `functions.php`.
2. Gắn WooCommerce Product Loop / Shortcode cho 4 nhóm sản phẩm chính và mini-cart trượt.
3. Gắn ACF / Customizer cho Hero Slider, Hotline, Địa chỉ 2 kho HN/HCM, Góc báo chí và Video Clip.
