# Hướng Dẫn Sử Dụng & Quản Lý Website Ple. 2.0

Tài liệu này hướng dẫn bạn cách đăng bài viết mới, phát hành ứng dụng, cập nhật dự án và quản lý nội dung hằng ngày cho **Ple. 2.0**.

> Nếu bạn muốn thao tác hoàn toàn trên trình duyệt mà không đụng vào Git/code, hãy xem thêm [`docs/CMS_GUIDE.md`](CMS_GUIDE.md).

---

## 1. Cách đăng bài viết mới

### Cách 1: Qua Pages CMS (khuyên dùng)
1. Đăng nhập Pages CMS tại `https://app.pagescms.org/` và mở repository `PhongLe206.github.io`.
2. Chọn mục **Bài viết** ở thanh bên trái → bấm **Add an entry**.
3. Điền các trường:
   - **Tiêu đề (`title`)**: Tên bài viết.
   - **Mô tả ngắn (`description`)**: Đoạn tóm tắt 1–2 câu hiển thị trên Google và thẻ chia sẻ.
   - **Ngày đăng (`date`)** và **Danh mục (`categories`)**.
   - **Thẻ (`tags`)**: Các từ khóa viết thường không dấu hoặc có dấu (ví dụ: `huong-dan`, `bao-mat`).
   - **Bản nháp (`draft`)**: Bật `true` nếu chưa muốn xuất bản; tắt `false` khi sẵn sàng lên trang.
4. Viết nội dung bằng trình soạn thảo trực quan, chèn ảnh (ảnh tự lưu vào `static/images/`), rồi bấm **Save** để commit lên GitHub.

### Cách 2: Tạo file Markdown trực tiếp
Chạy lệnh Hugo hoặc tạo file mới theo mẫu `archetypes/posts.md` trong thư mục `content/posts/`:
- Đặt tên file theo mẫu `YYYY-MM-DD-ten-bai-viet.md`.
- Đổi `draft: false` khi xuất bản.

---

## 2. Cách đăng ứng dụng mới & phát hành file cài đặt

### Bước 1: Đưa file cài đặt lên GitHub Releases (nếu có file `.exe`, `.msi`, `.apk`, `.zip`)
1. Mở repository mã nguồn của ứng dụng trên GitHub (ví dụ `PhongLe206/Ple-Dowload`).
2. Vào mục **Releases** → chọn **Draft a new release**.
3. Tạo **Tag** phiên bản (ví dụ `v2.3.0`), viết ghi chú phát hành, kéo thả tệp `.zip` / `.exe` / `.apk` vào mục **Attach binaries** rồi nhấn **Publish release**.
4. *(Khuyên dùng)* Tính mã SHA-256 của tệp tại trang [Lab SHA-256](https://phongle206.github.io/lab/sha256-verifier/) để dán vào hồ sơ ứng dụng.

### Bước 2: Tạo / cập nhật ứng dụng trên website
1. Trong Pages CMS, chọn **Kho ứng dụng** → **Add an entry** (hoặc sửa ứng dụng sẵn có).
2. Điền **Tên ứng dụng**, **Phiên bản**, **Ngày phát hành**, **Loại ứng dụng**, **Hệ điều hành hỗ trợ**, **Định dạng phân phối**.
3. Điền trường **`github_repo`** theo dạng `PhongLe206/<ten-repo>`. Khi website build, hệ thống tự động lấy liên kết tải xuống trực tiếp, dung lượng asset và số lượt tải từ GitHub Releases!
4. Nếu bạn phát hành file ngoài GitHub Releases, điền trực tiếp link vào trường **`download_url`**.
5. Bấm **Save**.

---

## 3. Cách cập nhật dự án

1. Mở **Dự án** trong Pages CMS (hoặc sửa file trong `content/projects/`).
2. Cập nhật **Trạng thái** (`active`, `completed`, `paused`, `archived`), **Phiên bản**, **Công nghệ sử dụng**, **Mục tiêu**, **Lộ trình (Roadmap)** và liên kết **Demo / Documentation / Bài viết**.
3. Nếu dự án gắn trường `github_repo` là repository công khai, số sao (`stars`), `forks`, ngôn ngữ chính và thời điểm push mới nhất sẽ tự động cập nhật ở lần build tiếp theo (hoặc kích hoạt thủ công workflow deploy trên GitHub Actions).

---

## 4. Quản lý Kho kiến thức, Thông tin cá nhân & Trang chủ

- **Kho kiến thức:** Chọn **Kho kiến thức** trong Pages CMS, vào thư mục chủ đề (ví dụ `dien-tu/`, `lap-trinh/`, `tri-tue-nhan-tao/`) và tạo tài liệu mới.
- **Thông tin cá nhân & Mạng xã hội:** Sửa trực tiếp mục **Thông tin cá nhân & Mạng xã hội** (`data/site/profile.yaml`) để đổi bio, email hoặc thêm/bớt liên kết mạng xã hội.
- **Nội dung trang chủ:** Sửa mục **Cấu hình Trang chủ** (`data/site/home.yaml`) để đổi tiêu đề Hero, nút CTA hoặc bật/tắt từng phân khu hiển thị.
