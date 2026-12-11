---
title: "Ple Dowload: Tiện ích chuẩn bị và in tài liệu Studocu, Scribd sang PDF"
slug: "ple-dowload-in-tai-lieu-studocu-scribd"
description: "Giới thiệu Ple Dowload (Manifest V3), cơ chế hai engine nạp trang Studocu và Scribd, tự từ chối cookie banner và hướng dẫn cài đặt chi tiết."
date: 2026-12-10T21:00:00+07:00
lastmod: 2026-12-10T21:00:00+07:00
categories:
  - Ứng dụng
tags:
  - chrome-extension
  - manifest-v3
  - javascript
  - huong-dan
featured: true
showComments: true
aliases:
  - /bai-viet/ple-dowload-in-tai-lieu-studocu-scribd/
---

Nếu từng thử nhấn `Ctrl + P` trực tiếp trên **Studocu** hoặc **Scribd** để lưu tài liệu về máy, bạn sẽ gặp ngay vài vấn đề quen thuộc: những trang chưa cuộn tới bị trắng trơn do lazy-load, ảnh độ phân giải cao chưa kịp tải, thanh điều hướng hay khung gợi ý tràn vào bản in, hoặc các trang ngang/dọc xen kẽ bị cắt xén khỏi khổ giấy.

**Ple Dowload** (`v2.2.0`) là tiện ích mở rộng trình duyệt (Manifest V3) mình viết để giải quyết gọn gàng các bước chuẩn bị đó. Thay vì vẽ lại tài liệu qua canvas hay gửi đường dẫn qua máy chủ trung gian, tiện ích nạp đủ toàn bộ trang ngay trong tab hiện tại, cô lập vùng nội dung và gọi chính hộp thoại in gốc (`window.print()`) của trình duyệt để lưu thành PDF — giữ nguyên độ sắc nét của vector, chữ có thể tìm kiếm/bôi đen được và chạy hoàn toàn cục bộ.

## 1. Các tính năng chính

- **Chuẩn bị và in gốc (Native Print) cho Studocu & Scribd:** Hỗ trợ các tên miền `*.studocu.com`, `*.studocu.vn`, `scribd.com` và `*.scribd.com`.
- **4 mức tốc độ xử lý:** `Chậm` (Ổn định), `Vừa` (Cân bằng — mặc định), `Nhanh` (Tối ưu) và `Rất nhanh` (Tối đa), tự động lưu lựa chọn vào `localStorage` cho các lần dùng sau.
- **Khôi phục trang gốc:** Hoàn tác toàn bộ thay đổi DOM, CSS, thuộc tính thẻ và vị trí cuộn ngay sau khi đóng hộp thoại in hoặc khi bấm **Khôi phục trang**.
- **Xóa cookie Studocu & tải lại:** Quét và xóa toàn bộ cookie thuộc `studocu.com` và `studocu.vn` (bao gồm cả cookie phân vùng `partitionKey`), sau đó tải lại tab hiện tại chỉ với một nút bấm.
- **Tự động từ chối cookie banner:** Tự động phát hiện và từ chối cookie không cần thiết trên các CMP phổ biến (`OneTrust`, `Didomi`, `Cookiebot`, `Usercentrics`, `Osano`, `TrustArc`...) khi mở Studocu hoặc Scribd.
- **Giao diện tối & song ngữ `VI / EN`:** Popup thiết kế theo phong cách tối giản **P-SUITE Dark Tech**, tự nhận diện nền tảng đang mở, hiển thị thanh tiến trình theo phần trăm hoặc trạng thái chờ và cho phép đổi nhanh tiếng Việt / tiếng Anh.

## 2. Bên trong Ple Dowload hoạt động như thế nào?

Studocu và Scribd dựng trình xem tài liệu rất khác nhau, nên tiện ích tách riêng hai engine xử lý thay vì dùng một bộ selector chung.

### Studocu: Cuộn kích hoạt, đo vùng chữ thực tế và cô lập DOM

Trên Studocu, `popup.js` chỉ tiêm `native-print.css` và `native-print.js` khi người dùng thực sự thao tác trên tab (`activeTab` + `scripting`), tránh chạy script nặng khi không cần thiết. Quy trình chuẩn bị gồm 4 bước:

1. **Cuộn để kích hoạt lazy-load (`hydrateAllPages`):** Script đặt `scroll-behavior: auto` rồi cuộn dần từ trên xuống theo bước nhảy `window.innerHeight * scrollStep` (tương ứng `0.125`, `0.25`, `0.5` hoặc `1` tùy mức tốc độ). Các khối `.page-content` được gom theo `data-page-index` và kiểm tra xem đã có chữ hoặc phần tử media (`img`, `svg`, `canvas`, `table`...) hay chưa cho đến khi cuối trang ổn định trong `1,5` giây (giới hạn tối đa `120` giây).
2. **Ép tải hình ảnh & chờ font chữ (`forceEagerImages`, `waitForFonts`):** Với mọi thẻ `img` và `source` trong các trang hợp lệ, engine chuyển `loading="lazy"` thành `loading="eager"`, nạp các thuộc tính `data-src`, `data-lazy-src`, `data-original`, `data-url`, `data-srcset`, `data-lazy-srcset` sang `src` / `srcset` chuẩn, rồi chờ ảnh (tối đa `15` giây) và `document.fonts.ready` (tối đa `5` giây).
3. **Đo kích thước thật của từng trang (`measure`):** Thay vì tin hoàn toàn vào chiều rộng khung bọc bên ngoài, hàm đo quét các phần tử media kết hợp `TreeWalker` duyệt các text node hiển thị để xác định cạnh phải thực tế của nội dung, cắt bớt phần lề trắng thừa nhưng vẫn giữ nguyên toàn bộ chữ và hình.
4. **Cô lập bố cục & sinh `@page` động (`markLayout`, `prepare`):** Các node tổ tiên của trang tài liệu được gắn lớp `.sn-anc` và gỡ bỏ giới hạn `height` / `overflow` / `flex`; các phần tử anh em không liên quan bị ẩn qua `.sn-hide` (có `MutationObserver` canh giữ nếu trang web tự chèn thêm popup hay banner). Với mỗi cặp kích thước `width × height` khác nhau, tiện ích sinh quy tắc `@page sn-<w>x<h>` với `margin: 0` và cộng `2px` đệm để trình duyệt xuất đúng từng trang mà không bị nhảy dòng hay cắt mép.

### Scribd: Dò đúng frame trình xem và tách `.outer_page_container`

Khác với Studocu, trình xem tài liệu của Scribd thường nằm lồng trong một `iframe`, vì vậy `content.js` được khai báo chạy ở `all_frames: true` (kèm bước tiêm dự phòng từ popup nếu frame vừa được nạp sau).

1. **Tìm frame chứa nhiều trang nhất:** Khi mở popup, `popup.js` gọi `chrome.webNavigation.getAllFrames` và gửi thông điệp `SNP_PING` tới tất cả frame để chọn đúng frame có `.outer_page_container` chứa nhiều phần tử `.outer_page[id^="outer_page_"]` nhất.
2. **Nạp trang theo hệ số tốc độ (`hydrate`):** Engine tạm bật hiển thị từng trang, cuộn từng trang chưa sẵn sàng vào giữa khung nhìn (`scrollIntoView`), chuyển `.image_layer img` sang `loading="eager"` và đợi cho đến khi `.text_layer`, hình ảnh hoặc `canvas` hoàn tất (thời gian chờ được nhân theo `scribdFactor` từ `2.5` ở mức `Chậm` xuống `0.35` ở mức `Rất nhanh`).
3. **Cô lập container & giữ đúng nhiều khổ trang (`isolateContainer`, `injectPrintStyle`):** Khối `.document_container` (hoặc `.outer_page_container`) được tạm đưa ra trực tiếp dưới `document.body`; các phần tử con khác của `body` cùng lớp viền/highlight của Scribd (`.b_tl`, `.b_tr`, `.highlighter_canvas`...) được ẩn đi trong chế độ `@media print`. Kích thước từng trang được đọc trực tiếp hoặc tính lại từ thuộc tính `transform: scale(...)` của `.newpage`, sau đó sinh quy tắc `@page snp_size_<w>x<h>` (cộng đệm `4px`) trước khi mở hộp thoại in.

### Khôi phục trang không để lại dấu vết

Cả hai engine đều ghi lại đầy đủ trạng thái ban đầu trước khi chỉnh sửa: tên lớp đã thêm, giá trị CSS inline trước đó, thuộc tính gốc (`style`, `loading`, `src`...), các text node bị ẩn, vị trí cuộn `(scrollX, scrollY)`, và thậm chí cả cặp `parentNode` / `nextSibling` của container đã di chuyển bên Scribd. Ngay khi hộp thoại in đóng lại (`afterprint`) hoặc khi bạn bấm **Khôi phục trang**, toàn bộ DOM được đưa về trạng thái trước lúc in.

### Tự động từ chối cookie banner & xóa cookie phân vùng

- **Auto Reject Cookies (`auto-reject-cookies.js`):** Chạy ở `document_idle` trên trang chính của Studocu và Scribd, theo dõi DOM trong tối đa `15` giây (tối đa `3` lần bấm). Script có thể xuyên qua cả Shadow DOM (`#usercentrics-root`, `#transcend-consent-manager`, `#onetrust-consent-sdk`, `#didomi-host`) để bấm nút từ chối trực tiếp của OneTrust, Didomi, Cookiebot, Usercentrics, Osano, TrustArc; đối chiếu nhãn nút từ chối song ngữ Việt/Anh; hoặc mở bảng tùy chỉnh, tắt các checkbox không bắt buộc rồi bấm lưu. Cơ chế bảo vệ (`VIEWER_GUARD_SELECTOR`) bỏ qua mọi hộp thoại chứa `.page-content` hoặc `.outer_page_container` để không bấm nhầm vào nội dung tài liệu.
- **Xóa cookie Studocu (`background.js`):** Service worker dùng `chrome.cookies.getAll({ domain, partitionKey: {} })` cho cả `studocu.com` và `studocu.vn` để thu thập luôn các cookie phân vùng (CHIPS), loại trùng theo `storeId`, `partitionKey`, `url` và `name`, xóa bằng `chrome.cookies.remove` rồi tải lại tab và tự kết nối lại từ popup.

## 3. Cấu trúc dự án và quyền mở rộng

```text
├── manifest.json             # Cấu hình Manifest V3, quyền và content scripts
├── popup.html                # Giao diện popup chính
├── popup.css                 # Style giao diện P-SUITE Dark Tech
├── popup.js                  # Điều khiển popup, i18n VI/EN, tiến trình & giao tiếp tab
├── background.js             # Service worker xử lý xóa cookie Studocu
├── native-print.js           # Engine nạp và chuẩn bị in tài liệu Studocu
├── native-print.css          # CSS cô lập trang in cho Studocu
├── content.js                # Engine nạp và chuẩn bị in tài liệu Scribd (chạy trong frames)
├── auto-reject-cookies.js    # Script tự động từ chối cookie banner trên trang đích
├── _locales/
│   ├── vi/messages.json      # Mô tả tiện ích tiếng Việt
│   └── en/messages.json      # Mô tả tiện ích tiếng Anh
└── icons/
    ├── logo.svg              # Logo vector P-DOWNLOAD
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```

Mọi quyền trong `manifest.json` đều được thu hẹp đúng phạm vi cần thiết và không gửi dữ liệu ra máy chủ ngoài:

| Quyền | Mục đích |
| :--- | :--- |
| `activeTab` | Đọc URL tab hiện tại và thực thi chuẩn bị/khôi phục khi người dùng mở popup. |
| `scripting` | Tiêm `native-print.js` / `native-print.css` vào Studocu hoặc tiêm dự phòng `content.js` vào frame Scribd. |
| `cookies` | Xóa cookie của `studocu.com` và `studocu.vn` khi người dùng bấm **Xóa cookie & tải lại**. |
| `webNavigation` | Liệt kê các frame trong tab Scribd để xác định frame chứa trình xem tài liệu. |
| `host_permissions` | Giới hạn hoạt động chỉ trên `*.studocu.com`, `*.studocu.vn`, `scribd.com` và `*.scribd.com`. |

## 4. Cài đặt (Load Unpacked)

Ple Dowload hoạt động trên các trình duyệt nhân Chromium (Chrome, Edge, Brave...) phiên bản `119` trở lên.

Clone repository về máy (hoặc tải file ZIP từ GitHub rồi giải nén):

```bash
git clone https://github.com/PhongLe206/Ple-Dowload.git
```

Sau đó nạp tiện ích vào trình duyệt:

1. Mở trang quản lý tiện ích: `chrome://extensions` (Chrome) hoặc `edge://extensions` (Edge).
2. Bật **Developer mode** (Chế độ dành cho nhà phát triển).
3. Nhấn **Load unpacked** (Tải tiện ích đã giải nén) và chọn thư mục gốc của dự án (thư mục chứa `manifest.json`).

## 5. Hướng dẫn sử dụng và chọn tốc độ

1. Mở một trang tài liệu trên **Studocu** hoặc **Scribd** và đợi trang nạp xong khung tài liệu ban đầu.
2. Nhấn vào biểu tượng **Ple Dowload** trên thanh công cụ trình duyệt:
   - Nhãn góc trên bên phải sẽ báo nền tảng đã nhận diện (`Studocu` hoặc `Scribd`).
   - Có thể chuyển nhanh ngôn ngữ giao diện giữa tiếng Việt và tiếng Anh qua nút `VI / EN`.
3. Chọn mức **Tốc độ** phù hợp với độ dài tài liệu và tốc độ mạng (`Chậm`, `Vừa`, `Nhanh` hoặc `Rất nhanh`).
4. Nhấn **Bắt đầu** và chờ thanh tiến trình chạy xong bước nạp trang, tải ảnh và dựng bố cục in.
5. Khi hộp thoại in của trình duyệt mở ra, chọn đích (Destination) là **Save as PDF / Lưu dưới dạng PDF**, kiểm tra phần xem trước rồi nhấn **Save / Lưu**.

### Tham khảo nhanh 4 mức tốc độ

| Mức tốc độ | Nhãn | Bước cuộn (Studocu) | Hệ số chờ (Scribd) | Khi nào nên dùng |
| :--- | :--- | :--- | :--- | :--- |
| **Chậm** | Ổn định | `0.125 × màn hình` | `2.5×` | Tài liệu dài, nhiều hình/công thức hoặc mạng chậm |
| **Vừa** | Cân bằng | `0.25 × màn hình` | `1.0×` | Mặc định, phù hợp với phần lớn tài liệu |
| **Nhanh** | Tối ưu | `0.5 × màn hình` | `0.65×` | Tài liệu ngắn hoặc mạng ổn định |
| **Rất nhanh** | Tối đa | `1.0 × màn hình` | `0.35×` | Tài liệu nhẹ, ít hình ảnh cần giải mã |

## 6. Một vài lưu ý khi sử dụng

- **Nếu thiếu trang hoặc ảnh chưa hiện hết:** Chọn **Khôi phục trang**, chuyển tốc độ xuống **Chậm** rồi bấm **Bắt đầu** lại để engine có thêm thời gian kích hoạt và chờ ảnh tải xong.
- **Nếu thông báo ghi nhận có trang `Không có chữ`:** Tài liệu gốc có những trang ở dạng ảnh scan hoặc `canvas`. File PDF xuất ra vẫn chứa đầy đủ hình ảnh của các trang đó, chỉ không chọn/copy chữ trực tiếp trên các trang ảnh.
- **Nếu giao diện trang web chưa tự trả về sau khi đóng hộp thoại in:** Mở lại popup và bấm **Khôi phục trang**.
- **Khi cần làm mới phiên xem trên Studocu:** Dùng nút **Xóa cookie & tải lại** ngay trong popup thay vì phải vào phần cài đặt trình duyệt tìm xóa thủ công từng domain.

[Mã nguồn Ple Dowload trên GitHub](https://github.com/PhongLe206/Ple-Dowload) · [Xem trong danh mục Dự án](/projects/ple-dowload/) · [Trang Kho ứng dụng](/apps/ple-dowload/)
