---
title: "uBlock Origin Lite: Trình chặn quảng cáo miễn phí, nhẹ máy và cách cài đặt trên mọi trình duyệt"
slug: "chan-quang-cao-mien-phi-ublock-origin-lite"
description: "Giới thiệu uBlock Origin Lite (uBOL) — tiện ích chặn quảng cáo miễn phí, mã nguồn mở chuẩn Manifest V3 — và hướng dẫn cài đặt từ các cửa hàng chính thức."
date: 2026-12-11T10:00:00+07:00
lastmod: 2026-12-11T10:00:00+07:00
categories:
  - Hướng dẫn
tags:
  - trinh-duyet
  - manifest-v3
  - bao-mat
  - huong-dan
featured: true
showComments: true
aliases:
  - /bai-viet/chan-quang-cao-mien-phi-ublock-origin-lite/
---

Lướt web mỗi ngày gần như không thể thiếu một trình chặn quảng cáo để tránh banner che nội dung, pop-up bật tab lạ và các đoạn mã theo dõi chạy ngầm. Tuy nhiên, không phải tiện ích nào miễn phí trên cửa hàng cũng sạch: nhiều trình chặn quảng cáo thu phí để mở khóa tính năng cơ bản, chèn "quảng cáo chấp nhận được" theo thỏa thuận riêng, hoặc âm thầm thu thập dữ liệu duyệt web.

Nếu bạn muốn một lựa chọn **hoàn toàn miễn phí, mã nguồn mở, không theo dõi người dùng và đủ nhẹ cho cả máy tính lẫn điện thoại**, cái tên đáng tin cậy nhất hiện nay là **uBlock Origin Lite (uBOL)** — phiên bản gọn nhẹ chuẩn Manifest V3 do chính tác giả **Raymond Hill (`gorhill`)** của *uBlock Origin* phát triển.

## 1. uBlock Origin Lite là gì và vì sao nên dùng?

**uBlock Origin Lite** là tiện ích chặn nội dung (quảng cáo, trình theo dõi, tên miền độc hại, công cụ đào tiền số...) được xây dựng từ nền tảng bộ lọc của uBlock Origin nhưng tối ưu cho **Manifest V3** (`declarativeNetRequest` API).

Điểm đáng giá nhất của uBOL nằm ở kiến trúc **hoàn toàn khai báo (declarative)**:

- **Không tốn CPU/RAM ngầm:** Khác với các trình chặn quảng cáo chạy tiến trình nền liên tục để kiểm tra từng kết nối mạng, uBOL bàn giao toàn bộ quy tắc lọc cho chính engine của trình duyệt xử lý. Service worker của tiện ích chỉ thức dậy khi bạn bấm vào biểu tượng popup hoặc mở trang bảng điều khiển.
- **Chặn ngay từ lúc vừa mở trình duyệt:** Do quy tắc được đăng ký sẵn ở cấp trình duyệt, uBOL lọc chuẩn xác ngay cả khi trình duyệt mới khởi động hoặc vừa mở tab đầu tiên — tránh tình trạng lọt quảng cáo trong lúc chờ extension khởi tạo.
- **Riêng tư tuyệt đối:** Theo [chính sách quyền riêng tư](https://github.com/uBlockOrigin/uBOL-home/wiki/Privacy-policy) của dự án, uBOL không chứa mã phân tích hay telemetry, không nhận tài trợ/quyên góp, và không tự gửi yêu cầu ra máy chủ bên ngoài (trừ khi bạn chủ động đăng ký danh sách bộ lọc từ một URL bên thứ ba).
- **Cài xong là dùng ngay:** Mặc định tiện ích đã bật sẵn bộ quy tắc cốt lõi của uBlock Origin (`uBlock filters`), `EasyList`, `EasyPrivacy`, `Peter Lowe`, cùng các danh sách chặn liên kết độc hại (`uBlock filters – Badware risks`, `Malicious URL Blocklist`).

## 2. Hướng dẫn cài đặt qua cửa hàng tiện ích chính thức

Để tránh cài nhầm tiện ích giả mạo hoặc nhái tên trên cửa hàng, bạn nên truy cập trực tiếp các liên kết chính thức được tổng hợp tại kho mã nguồn [uBlockOrigin/uBOL-home](https://github.com/uBlockOrigin/uBOL-home):

| Trình duyệt / Nền tảng | Cửa hàng chính thức |
| :--- | :--- |
| **Chrome, Brave, Cốc Cốc, Opera, Vivaldi...** | [Chrome Web Store](https://chromewebstore.google.com/detail/ublock-origin-lite/ddkjiahejlhfcafbddmgiahcphecmpfh) |
| **Microsoft Edge** | [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/ublock-origin-lite/cimighlppcgcoapaliogpjjdehbnofhn) |
| **Mozilla Firefox (Desktop & Android)** | [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/ublock-origin-lite/) |
| **Apple Safari (macOS, iOS, iPadOS)** | [Apple App Store](https://apps.apple.com/app/ublock-origin-lite/id6745342698) |

### Google Chrome và các trình duyệt nhân Chromium

Áp dụng cho Google Chrome, Brave, Cốc Cốc, Opera, Vivaldi hoặc Arc trên máy tính:

1. Mở trang [uBlock Origin Lite trên Chrome Web Store](https://chromewebstore.google.com/detail/ublock-origin-lite/ddkjiahejlhfcafbddmgiahcphecmpfh).
2. Nhấn **Add to Chrome** (*Thêm vào Chrome*) rồi chọn **Add extension** (*Thêm tiện ích*) để xác nhận.
3. Nhấn vào biểu tượng mảnh ghép (Extensions) ở góc trên bên phải thanh công cụ và bấm **Ghim (Pin)** để tiện bật/tắt nhanh khi cần.

### Microsoft Edge

1. Mở liên kết [uBlock Origin Lite trên Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/ublock-origin-lite/cimighlppcgcoapaliogpjjdehbnofhn) bằng trình duyệt Edge.
2. Nhấn **Get** (*Tải về*) → chọn **Add extension** (*Thêm phần mở rộng*).
3. Nếu muốn hiện biểu tượng trên thanh công cụ, bấm biểu tượng Extensions rồi bật hiển thị cạnh **uBlock Origin Lite**.

### Mozilla Firefox (Desktop & Android)

1. Mở [uBlock Origin Lite trên Firefox Add-ons](https://addons.mozilla.org/firefox/addon/ublock-origin-lite/) bằng Firefox.
2. Nhấn **Add to Firefox** (*Thêm vào Firefox*) và xác nhận cấp quyền khi trình duyệt hỏi.

> **Lưu ý cho người dùng Firefox:** Khác với Chrome, Firefox vẫn hỗ trợ đầy đủ chuẩn Manifest V2. Nếu bạn cần các tính năng lọc nâng cao như lọc động (*Dynamic filtering*) hoặc quy tắc mạng phức tạp hơn, bạn vẫn có thể cài bản [uBlock Origin đầy đủ](https://addons.mozilla.org/firefox/addon/ublock-origin/). Nếu thích gọn nhẹ, cài xong dùng ngay thì dùng **uBlock Origin Lite** — và nhớ **chỉ chọn một trong hai**, không bật song song.

### Apple Safari (macOS, iOS, iPadOS)

Khác với các trình duyệt khác, tiện ích mở rộng của Safari được phân phối dưới dạng ứng dụng trên App Store nên bạn cần thêm bước kích hoạt trong phần cài đặt:

1. Tải [uBlock Origin Lite từ App Store](https://apps.apple.com/app/ublock-origin-lite/id6745342698) về máy Mac, iPhone hoặc iPad.
2. **Trên macOS:** Mở **Safari → Settings (Cài đặt) → Extensions (Phần mở rộng)**, tích chọn **uBlock Origin Lite** và bật quyền truy cập cho tất cả trang web (*Allow on All Websites*).
3. **Trên iPhone / iPad:** Mở **Cài đặt (Settings) → Ứng dụng (Apps) → Safari → Phần mở rộng (Extensions)**, chọn **uBlock Origin Lite**, bật **Cho phép phần mở rộng** và cấp quyền **Cho phép** trên mọi trang web.
4. Kiểm tra thêm mục **Trình chặn nội dung (Content Blockers)** trong cài đặt Safari để chắc chắn tính năng này đang được bật cho tất cả trang web; nếu tắt nhầm, uBOL có thể không chặn được quảng cáo trên Safari.

## 3. Hai bước tinh chỉnh nhanh để chặn mượt hơn ở Việt Nam

Sau khi cài xong, bạn chỉ cần mở popup của uBOL trên thanh công cụ và chỉnh nhanh hai điểm dưới đây:

### Chọn đúng chế độ lọc (thanh trượt trong popup)

uBOL chia mức độ lọc thành 4 nấc trên thanh trượt:

| Chế độ | Cơ chế hoạt động | Khi nào nên dùng |
| :--- | :--- | :--- |
| **Không có bộ lọc** | Tạm tắt toàn bộ việc chặn trên trang web hiện tại | Khi trang web cần tắt chặn quảng cáo để đăng nhập, thanh toán hoặc phát video |
| **Cơ bản** | Chỉ chặn các yêu cầu mạng theo danh sách lọc, không cần quyền đọc/sửa dữ liệu trang | Khi muốn hạn chế tối đa quyền truy cập của tiện ích |
| **Tối ưu** | Chặn mạng nâng cao kèm lọc CSS/scriptlet theo từng trang cụ thể | **Khuyên dùng làm mặc định** cho đa số người dùng |
| **Hoàn toàn** | Bổ sung lọc mở rộng chung (generic cosmetic filtering) để ẩn nốt các khung trống | Khi gặp trang web còn sót khung trắng nơi quảng cáo từng nằm |

> **Mẹo kiểm tra quyền:** Nếu bạn kéo chế độ mặc định lên **Tối ưu** hoặc **Hoàn toàn** mà thấy thanh trượt tự nhảy về **Cơ bản**, hãy vào trang quản lý tiện ích của trình duyệt (`chrome://extensions`, `edge://extensions`, `about:addons` hoặc Safari Settings) và kiểm tra xem uBOL đã được cấp quyền đọc/thay đổi dữ liệu trên **tất cả trang web** hay chưa.

### Bật bộ lọc tiếng Việt (`ABPVN List`)

Để chặn hiệu quả hơn các banner, pop-up và quảng cáo trên các website tiếng Việt:

1. Bấm biểu tượng **uBlock Origin Lite** trên thanh công cụ, chọn biểu tượng bánh răng (**Mở bảng điều khiển**).
2. Trong tab **Danh sách bộ lọc**, cuộn xuống mục **Khu vực, ngôn ngữ** (hoặc gõ `ABPVN` vào ô **Tìm danh sách**).
3. Tích chọn **`vn: ABPVN List`**.

Ngoài ra, ngay trong popup của uBOL còn có công cụ **Xóa một phần tử** (ẩn tạm một khung quảng cáo/popup che màn hình, tải lại trang sẽ hiện lại) và **Tạo một bộ lọc tùy chỉnh** để ẩn vĩnh viễn phần tử bạn chọn. Trong bảng điều khiển cũng có tab **Bộ lọc tự tạo** và phần **Thêm danh sách bộ lọc…** nếu bạn muốn tự viết bộ lọc hoặc đăng ký thêm danh sách ngoài.

## 4. Một vài lưu ý khi sử dụng

- **Không dùng chung nhiều trình chặn quảng cáo:** Bật song song uBOL với AdBlock, AdGuard hay trình chặn tích hợp khác dễ làm xung đột quy tắc và tăng khả năng lỗi trang web mà không chặn sạch hơn.
- **Cách bộ lọc được cập nhật:** Các bộ quy tắc tích hợp sẵn được biên dịch ngay trong gói tiện ích và tự động làm mới mỗi khi trình duyệt cập nhật phiên bản uBOL mới.
- **Chuyển từ uBlock Origin sang uBOL trên Chrome:** Chrome không tự động chuyển uBO (Manifest V2) sang uBOL; bạn cần cài uBOL thủ công và tắt/gỡ uBO nếu trình duyệt đã ngừng hỗ trợ MV2. Với nhu cầu "cài xong để đó", trải nghiệm trên uBOL gần như tương đương, chỉ khác ở một số bộ lọc động hoặc quy tắc nâng cao mà API Manifest V3 chưa hỗ trợ.
- **Khi trang web bị lỗi hiển thị:** Hãy kéo thanh trượt trong popup xuống **Cơ bản** hoặc **Không có bộ lọc** cho riêng trang đó, hoặc bấm biểu tượng trò chuyện (**Báo cáo lỗi trên trang này**) để gửi phản hồi bộ lọc cho cộng đồng bảo trì.

[Kho mã nguồn uBOL trên GitHub](https://github.com/uBlockOrigin/uBOL-home) · [Câu hỏi thường gặp (FAQ)](https://github.com/uBlockOrigin/uBOL-home/wiki/Frequently-asked-questions-%28FAQ%29) · [Xử lý sự cố (Troubleshooting)](https://github.com/uBlockOrigin/uBOL-home/wiki/Troubleshooting)
