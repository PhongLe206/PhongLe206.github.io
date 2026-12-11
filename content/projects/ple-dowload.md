---
title: "Ple Dowload"
slug: "ple-dowload"
description: "Tiện ích trình duyệt Manifest V3 giúp nạp đủ trang, cô lập bố cục và in tài liệu Studocu, Scribd sang PDF."
date: 2026-12-10T21:00:00+07:00
lastmod: 2026-12-10T21:00:00+07:00
status: "active"
featured: true
weight: 1
version: "2.2.0"
tools:
  - Chrome Extension
  - Manifest V3
  - JavaScript
  - CSS Print
github_repo: "PhongLe206/Ple-Dowload"
article: "/posts/ple-dowload-in-tai-lieu-studocu-scribd/"
app_page: "/apps/ple-dowload/"
goal: "Chuẩn bị tài liệu Studocu và Scribd để in nguyên bản sang PDF hoàn toàn cục bộ trên trình duyệt, không phụ thuộc máy chủ trung gian."
roadmap:
  - "Phát hành gói đóng gói ZIP chính thức qua GitHub Releases"
  - "Bổ sung mã kiểm tra SHA-256 cho từng phiên bản phát hành"
  - "Tiếp tục tối ưu khả năng nhận diện cấu trúc DOM mới của Studocu và Scribd"
aliases:
  - /du-an/ple-dowload/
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

## Lịch sử phiên bản

- **v2.2.0:** Hỗ trợ hai engine Studocu & Scribd, 4 mức tốc độ, khôi phục DOM hoàn chỉnh, tự từ chối cookie banner, xóa cookie phân vùng Studocu và giao diện song ngữ VI/EN.
