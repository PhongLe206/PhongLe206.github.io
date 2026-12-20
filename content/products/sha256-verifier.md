---
title: "Kiểm tra Checksum SHA-256"
slug: "sha256-verifier"
description: "Tính và đối chiếu mã băm SHA-256 cho tệp cài đặt hoặc văn bản hoàn toàn cục bộ trên trình duyệt bằng Web Crypto API."
date: 2026-12-11T11:00:00+07:00
lastmod: 2026-12-11T11:00:00+07:00
status: "ready"
type_label: "Web Tool"
featured: true
weight: 3
tool_id: "sha256-verifier"
aliases:
  - /lab/sha256-verifier/
---

Công cụ này dùng **Web Crypto API (`crypto.subtle.digest`)** có sẵn trong trình duyệt để tính mã băm **SHA-256** ngay trên máy của bạn. Không có tệp tin hay văn bản nào được tải lên mạng.

Phù hợp để kiểm tra tính toàn vẹn của các tệp phần mềm (`.zip`, `.exe`, `.msi`, `.apk`) tải về từ trang **Sản phẩm** hoặc **GitHub Releases** trước khi cài đặt.
