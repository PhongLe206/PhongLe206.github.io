# Hướng Dẫn Khôi Phục Phiên Bản Cũ (Rollback)

Toàn bộ phiên bản Jekyll trước khi nâng cấp đã được sao lưu an toàn bằng Git tag **`v1.0-jekyll-backup`** (trỏ tới commit `0e8f7f5`) mà không xóa bất kỳ lịch sử Git nào.

---

## Trường hợp 1: Muốn hủy nâng cấp khi CHƯA merge `upgrade/ple-v2` vào `main`

Nhánh `main` vẫn đang là phiên bản Jekyll gốc. Website chính không bị ảnh hưởng; bạn chỉ cần tiếp tục dùng `main` như bình thường hoặc đóng Pull Request.

---

## Trường hợp 2: Đã merge vào `main` và muốn khôi phục khẩn cấp về Jekyll v1.0

### Bước 1: Tạo commit revert trên `main` hoặc khôi phục nội dung từ tag `v1.0-jekyll-backup`
*(Khuyên dùng cách tạo nhánh/commit mới thay vì `git push --force` để giữ nguyên lịch sử Git)*:

```bash
git checkout main
git pull origin main
git checkout -b rollback/jekyll-v1
git rm -rf .
git checkout v1.0-jekyll-backup -- .
git commit -m "revert: restore Jekyll v1.0 from v1.0-jekyll-backup"
git push origin rollback/jekyll-v1
```

Sau đó mở Pull Request từ `rollback/jekyll-v1` vào `main` và merge.

### Bước 2: Chuyển lại nguồn GitHub Pages sang Jekyll (nếu cần)
1. Vào **Settings → Pages** trên repository `PhongLe206/PhongLe206.github.io`.
2. Dưới **Build and deployment → Source**, đổi từ **GitHub Actions** về lại **Deploy from a branch** → chọn nhánh **`main`** và thư mục **`/(root)`** → nhấn **Save**.
3. Đợi 1–3 phút để GitHub Pages dựng lại website Jekyll cũ.

---

## Trường hợp 3: Chỉ muốn quay lại một phiên bản Ple. 2.0 trước đó

Sử dụng **GitHub Actions → Deploy Ple. 2.0 to GitHub Pages**:
- Mở tab **Actions**, chọn lần chạy thành công gần nhất trước sự cố, hoặc `git revert <commit-loi>` trên `main` và push để hệ thống tự build lại bản ổn định.
