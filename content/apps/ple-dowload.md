---
title: "Ple Dowload"
slug: "ple-dowload"
description: "Tiện ích trình duyệt Manifest V3 chuẩn bị toàn bộ trang và in tài liệu Studocu, Scribd sang PDF nguyên bản cục bộ."
date: 2026-12-10T21:00:00+07:00
lastmod: 2026-12-10T21:00:00+07:00
release_date: "2026-12-10"
version: "2.2.0"
status: "stable"
featured: true
app_type: "Browser Extension"
os:
  - Browser Extension
  - Windows
  - macOS
  - Linux
formats:
  - Extension
  - ZIP
  - Source
github_repo: "PhongLe206/Ple-Dowload"
download_url: ""
file_size: "50.1 KB (.zip)"
sha256: "492fad9ab18aaf52374e482099084a79885adc556f4ed765a043e33051660e45"
license: "Chưa công bố tệp LICENSE trên repository"
requirements: "Trình duyệt nhân Chromium 119 trở lên (Google Chrome, Microsoft Edge, Brave, Cốc Cốc, Vivaldi, Arc)."
article: "/posts/ple-dowload-in-tai-lieu-studocu-scribd/"
project_page: "/projects/ple-dowload/"
features:
  - "Hai engine xử lý chuyên biệt cho Studocu và Scribd (kể cả tài liệu nằm trong iframe)"
  - "4 mức tốc độ xử lý: Chậm, Vừa, Nhanh, Rất nhanh — tự lưu tùy chọn"
  - "Đo kích thước thực tế từng trang và sinh quy tắc @page CSS động cho nhiều khổ giấy"
  - "Khôi phục nguyên trạng DOM, CSS và vị trí cuộn sau khi in"
  - "Tự động từ chối cookie banner trên các CMP phổ biến và xóa nhanh cookie Studocu"
  - "Giao diện P-SUITE Dark Tech song ngữ VI / EN"
changelog:
  - version: "2.2.0"
    date: "2026-12-10"
    notes: "Hoàn thiện hai engine Studocu & Scribd, thêm 4 mức tốc độ, auto-reject cookie banner qua Shadow DOM, xóa cookie phân vùng Studocu và giao diện song ngữ VI/EN."
---

**Ple Dowload** là tiện ích mở rộng trình duyệt chuẩn **Manifest V3** giúp bạn nạp đủ các trang tài liệu trên **Studocu** và **Scribd**, loại bỏ các thành phần thừa và gọi hộp thoại in gốc (`window.print()`) của trình duyệt để lưu thành file PDF sắc nét, giữ nguyên văn bản có thể tìm kiếm và sao chép.

## Hướng dẫn cài đặt (Load Unpacked)

Hiện tại kho mã nguồn `PhongLe206/Ple-Dowload` phân phối trực tiếp qua mã nguồn và gói ZIP từ GitHub (chưa có GitHub Release đóng gói sẵn — khi có Release mới, nút tải xuống phía trên sẽ tự động cập nhật đường dẫn trực tiếp).

1. Tải mã nguồn bằng `git clone https://github.com/PhongLe206/Ple-Dowload.git` hoặc tải gói ZIP từ nút tải xuống ở trên rồi giải nén.
2. Mở trang quản lý tiện ích của trình duyệt (`chrome://extensions` trên Chrome hoặc `edge://extensions` trên Edge).
3. Bật chế độ **Developer mode** (Chế độ dành cho nhà phát triển).
4. Nhấn **Load unpacked** (Tải tiện ích đã giải nén) và chọn thư mục chứa tệp `manifest.json`.

## Cách sử dụng nhanh

1. Mở tài liệu trên Studocu hoặc Scribd và đợi khung tài liệu hiển thị.
2. Nhấn biểu tượng **Ple Dowload** trên thanh công cụ, chọn tốc độ phù hợp (`Vừa` cho đa số tài liệu, `Chậm` cho tài liệu dài nhiều hình).
3. Nhấn **Bắt đầu**, đợi quá trình chuẩn bị hoàn tất và chọn **Save as PDF / Lưu dưới dạng PDF** trong hộp thoại in.
4. Nếu cần làm mới trạng thái trang web, bấm **Khôi phục trang** trong popup.

Để tìm hiểu chi tiết cơ chế hoạt động bên trong hai engine, xem thêm bài viết [Ple Dowload: Tiện ích chuẩn bị và in tài liệu Studocu, Scribd sang PDF](/posts/ple-dowload-in-tai-lieu-studocu-scribd/).
