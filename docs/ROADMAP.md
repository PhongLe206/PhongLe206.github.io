# Lộ Trình Phát Triển Tiếp Theo (Roadmap)

Tài liệu định hướng các bước mở rộng lâu dài cho **Ple. 2.0** mà vẫn giữ nguyên triết lý miễn phí, gọn nhẹ và dễ bảo trì.

---

## Giai đoạn gần (Sau khi triển khai Ple. 2.0)

1. **Kích hoạt GitHub Discussions & Giscus:** Bật Discussions trên `PhongLe206/PhongLe206.github.io`, cấu hình `category_id` trong `data/site/giscus.yaml` qua Pages CMS.
2. **Phát hành GitHub Release cho Ple Dowload:** Tạo Release chính thức đầu tiên trên `PhongLe206/Ple-Dowload` kèm tệp `.zip` đóng gói sẵn và mã kiểm tra SHA-256 để Kho ứng dụng hiển thị nút tải trực tiếp và đếm lượt tải thật.
3. **Kết nối Pages CMS:** Đăng nhập `app.pagescms.org` và cấp quyền cho `PhongLe206/PhongLe206.github.io` để bắt đầu đăng bài trực tiếp từ trình duyệt.

## Giai đoạn trung hạn

4. **Làm giàu Kho kiến thức (`/knowledge/`):** Bổ sung các ghi chép thực tế theo 9 chuyên mục sẵn có (Lập trình, Điện tử, Mạng máy tính, Hệ thống nhúng, AI...) và hỗ trợ sơ đồ Mermaid / công thức KaTeX.
5. **Mở rộng Phòng thử nghiệm (`/lab/`):** Thêm các công cụ web chạy 100% cục bộ khi có nhu cầu thực tế như công cụ tính toán mạng IP/Subnet, chuyển đổi định dạng JSON/YAML/Base64 hoặc mô phỏng thuật toán.
6. **Tối ưu ảnh tự động:** Áp dụng định dạng WebP/AVIF cho ảnh chụp màn hình ứng dụng và ảnh minh họa bài viết mới qua Hugo Image Processing.

## Giai đoạn dài hạn

7. **PWA tùy chọn:** Xem xét thêm Web App Manifest và Service Worker tối giản nếu người dùng có nhu cầu lưu đọc tài liệu ngoại tuyến.
8. **Tên miền tùy chỉnh (Custom Domain):** Nếu trong tương lai chuyển sang tên miền riêng, chỉ cần thêm tệp `static/CNAME` và cập nhật `baseURL` trong `config/_default/hugo.toml`.
