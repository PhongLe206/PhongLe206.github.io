---
title: "Ple Dowload"
description: "Tiện ích trình duyệt Manifest V3 giúp nạp đủ trang, cô lập bố cục và in tài liệu Studocu, Scribd sang PDF."
tools:
  - Chrome Extension
  - Manifest V3
  - JavaScript
  - CSS Print
repo: "https://github.com/PhongLe206/Ple-Dowload"
article: "/bai-viet/ple-dowload-in-tai-lieu-studocu-scribd/"
featured: true
order: 2
---

Tiện ích mở rộng trình duyệt (Manifest V3, hỗ trợ Chromium `119+`) giúp chuẩn bị tài liệu trên **Studocu** và **Scribd** để xuất sang PDF trực tiếp bằng hộp thoại in gốc của trình duyệt, chạy hoàn toàn cục bộ trên máy người dùng.

## Điểm nổi bật

- **Hai engine xử lý riêng cho Studocu và Scribd:** Tự động cuộn để nạp toàn bộ các trang lazy-load, ép tải hình ảnh, chờ font chữ, đo kích thước từng trang và tạo quy tắc `@page` CSS vừa khít — hỗ trợ cả tài liệu có nhiều khổ trang khác nhau.
- **Cô lập vùng in & khôi phục trang gốc:** Ẩn thanh điều hướng, banner và phần tử dư thừa khi in, đồng thời lưu lại trạng thái DOM/CSS và vị trí cuộn để tự động hoàn tác sau `afterprint` hoặc khi bấm **Khôi phục trang**.
- **Tiện ích cookie đi kèm:** Tự động từ chối cookie không cần thiết trên các hộp thoại CMP phổ biến (`OneTrust`, `Didomi`, `Cookiebot`, `Usercentrics`, `Osano`, `TrustArc`...) và hỗ trợ xóa nhanh cookie của `studocu.com` / `studocu.vn` (bao gồm cookie phân vùng) rồi tải lại trang.
- **Giao diện tối & song ngữ `VI / EN`:** Thiết kế popup tối giản với 4 mức tốc độ xử lý (`Chậm`, `Vừa`, `Nhanh`, `Rất nhanh`), thanh tiến trình trực quan và tự lưu tùy chọn người dùng.

## Cài đặt nhanh

1. Clone hoặc tải mã nguồn từ [PhongLe206/Ple-Dowload](https://github.com/PhongLe206/Ple-Dowload).
2. Mở `chrome://extensions` (hoặc `edge://extensions`), bật **Developer mode**.
3. Chọn **Load unpacked** và trỏ tới thư mục gốc chứa `manifest.json`.
