---
title: "Đưa website đầu tiên lên GitHub Pages"
slug: "dua-website-len-github-pages"
description: "Cách tạo địa chỉ github.io, bật xuất bản từ nhánh main và kiểm tra khi bản cập nhật chưa hiện."
date: 2026-12-10T00:00:00+07:00
lastmod: 2026-12-10T00:00:00+07:00
categories:
  - Hướng dẫn
tags:
  - github-pages
  - jekyll
  - huong-dan
featured: false
showComments: true
aliases:
  - /bai-viet/dua-website-len-github-pages/
---

GitHub Pages giúp bạn đưa một trang giới thiệu, blog hoặc danh mục dự án lên mạng từ các file trong một repository. Với website cá nhân, địa chỉ mặc định có dạng `https://<username>.github.io/`.

## 1. Tạo kho cho website

Trên GitHub, chọn **New repository**, đặt tên kho là `<username>.github.io` và chọn **Public** nếu dùng GitHub Free. Thay `<username>` bằng tên tài khoản của bạn. Nếu tự làm từ đầu, đặt một file `index.html` ở thư mục gốc, cùng cấp với `README.md` nếu có. Đây là trang GitHub Pages sẽ mở khi người đọc truy cập địa chỉ chính.

Bạn có thể bắt đầu với một trang thật ngắn để kiểm tra cách xuất bản:

```html
<!doctype html>
<html lang="vi">
<meta charset="utf-8">
<title>Website của mình</title>
<h1>Xin chào!</h1>
<p>Đây là trang mình đang thử với GitHub Pages.</p>
</html>
```

## 2. Bật xuất bản từ nhánh `main`

Trong kho, vào **Settings → Pages**. Dưới **Build and deployment**, chọn **Deploy from a branch**, chọn **main** và **/(root)** rồi nhấn **Save**. Sau lần xuất bản đầu tiên, trang cài đặt Pages sẽ hiển thị địa chỉ website. Mở địa chỉ trong cửa sổ ẩn danh để kiểm tra người đọc có thể truy cập.

## 3. Thử cập nhật một dòng

Sửa câu giới thiệu trong file trang chủ. Trong GitHub Desktop, chọn **Commit to main** để ghi một mốc thay đổi trên máy, sau đó chọn **Push origin** để gửi mốc đó lên GitHub. Website sẽ cập nhật sau khi GitHub Pages dựng xong bản mới. Quá trình này có thể mất tới 10 phút.

## Khi chưa thấy thay đổi

1. Mở tab **Code** trên GitHub và kiểm tra file vừa sửa đã xuất hiện trên nhánh `main`.
2. Mở tab **Actions** và xem kết quả lần triển khai mới nhất. Nếu có lỗi, mở bước bị đánh dấu đỏ để đọc thông báo.
3. Nếu địa chỉ trả về `404`, kiểm tra tên kho, tên file trang chủ và thư mục xuất bản trong **Settings → Pages**. Sau khi triển khai thành công, thử mở lại địa chỉ trong cửa sổ ẩn danh.

[Hướng dẫn GitHub Pages](https://docs.github.com/en/pages/quickstart) · [Xử lý lỗi 404](https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites)
