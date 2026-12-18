# Shun Closet ♡

**Our wardrobe. Our style. Our story.**

Tủ đồ thông minh dành cho Anh & Bé <3.

## Mockup chuẩn giao diện — Oak & Liquid Glass (RC8)

![Shun Closet — Oak & Liquid Glass, mockup đã duyệt](docs/mockup-oak-glass.jpg)

Thiết kế được chốt ngày 18/12/2026, thay thế giao diện cũ. Xem [DESIGN.md](DESIGN.md) để triển khai thống nhất. Dữ liệu trang phục trong mockup là minh họa; ảnh thực của người dùng không được đưa lên GitHub.

- Bản đang chạy: [Shun Closet trên Cloudflare](https://shun-closet.ngoquytai.workers.dev/).
- RC8: tủ đồ mặc định, nền trắng ngà, tông gỗ sồi, nút Liquid Glass, chi tiết ảnh lớn và phối đồ cá nhân/cặp đôi. Lịch sử, đồ cũ, lịch dự kiến, thống kê, AI, đồng bộ, cập nhật và sao lưu được giữ.
- GitHub Pages là bản chạy cục bộ; chỉ bản Cloudflare sử dụng xác thực và cơ sở dữ liệu riêng tư. HTML dành cho Cloudflare nằm trong `cloudflare/hosted-index.html`; mã frontend dùng chung.
- Mã bất biến: Anh-Ao-001, Be-Ao-001, Chung-Ao-001; bộ đếm độc lập theo chủ sở hữu và nhóm; không tái sử dụng.

## Bản 0.1
Ứng dụng web không cần build. Mở index.html hoặc bật GitHub Pages: Settings → Pages → Deploy from a branch → main / (root).
Dữ liệu cá nhân lưu trong trình duyệt, không đưa ảnh quần áo thật hoặc khóa API vào GitHub công khai. Sao lưu JSON qua Cài đặt. Chưa đồng bộ giữa thiết bị.
Gợi ý phiên bản đầu dựa trên quy tắc và lịch sử; nhận diện ảnh AI thực sự và đồng bộ cloud là các giai đoạn tiếp theo.

## Roadmap
- Digital closet: item, ảnh, mã, phân loại, thông tin mua, yêu thích, tình trạng.
- Outfit Studio: phối thủ công, lưu outfit cá nhân/đôi, lịch sử mặc, thống kê.
- AI: nhận diện ảnh, gợi ý cá nhân hóa, phối đôi, thời tiết.
- Cloud: đăng nhập, phân quyền, đồng bộ và sao lưu riêng tư.
Shun Closet v0.1.0

## v0.2.0 — Chụp outfit & nhận diện ảnh
- Chụp ngay tại Home hoặc Phối đồ, chọn Anh/Bé/Cả hai; xác nhận gợi ý trước khi lưu nhật ký.
- Chế độ nhanh so sánh màu; chế độ AI nâng cao dùng CLIP ViT-B/32 qua Transformers.js 3.8.1, chạy trong Web Worker bằng WASM. Tải mô hình lần đầu qua Internet; không cần API key. Không gửi ảnh lên dịch vụ suy luận.
- AI so sánh vùng áo/quần cắt theo vị trí tương đối với ảnh item; điểm tương đồng không phải xác suất chính xác. Chưa có nhận diện phân vùng trang phục đầy đủ; kết quả mơ hồ cần chọn thủ công.
- Thêm item mới bằng khung cắt ảnh, mã cấp lúc lưu outfit; lưu tối đa ba vector tham chiếu đã xác nhận cho item.
- Có fallback khi AI không chạy được; dữ liệu vẫn lưu tại trình duyệt. Chưa kiểm thử runtime trên iOS và chưa có cloud sync.
- [Tài liệu mô hình](https://huggingface.co/Xenova/clip-vit-base-patch32).

## v0.3.0 — Cloud Sync (OBSOLETE)
- Hai tài khoản email OTP, tủ chung riêng tư, mã mời một lần, đồng bộ snapshot có kiểm tra revision.
- Chưa có backend chạy thực tế; xem [hướng dẫn cấu hình](docs/CLOUD_SETUP.md) và [SQL schema](supabase/schema.sql).
- Đồng bộ thủ công; không tự gộp các thay đổi xung đột. Vẫn lưu cục bộ và xuất JSON.

## v0.3.1 — Kết nối mặc định (OBSOLETE)
- Project URL và publishable key đã được cấu hình sẵn; người dùng chỉ cần đăng nhập. Publishable key là khóa phía client, không phải secret key.
- Cần chạy SQL schema và tạo hai tài khoản xác thực trên Supabase trước khi sử dụng; chưa xác minh backend thực tế.

## v0.4.0 — Đăng nhập như Shun Home
- Nhánh [obsolete/supabase-cloud-v0.3.1](https://github.com/shunkzm0622/ShunCloset/tree/obsolete/supabase-cloud-v0.3.1) lưu nguyên luồng Supabase cũ, không phát triển tiếp.
- `main` không còn sử dụng Supabase, mã mời hoặc tài khoản Anh/Bé riêng. Anh/Bé/Dùng chung vẫn là các nhãn sở hữu. Một tài khoản ChatGPT (đăng nhập bằng email) sử dụng cùng tủ trên nhiều thiết bị; tài khoản ChatGPT khác có tủ khác.
- GitHub Pages tiếp tục là bản lưu cục bộ. Đăng nhập và đồng bộ cần triển khai thư mục `web` trên nền tảng có xác thực ChatGPT và D1 giống Shun Home. Chưa triển khai máy chủ thực tế.
- Xem [hướng dẫn triển khai](web/README.md).

## v0.4.1 — Shared Closet & Personal Stylist
- Separate authorized email accounts, one shared closet; private membership table and permission check on each request. This replaces the per-account closet design of v0.4.0. Deployment and actual account grants remain pending.
- Outfit Today ranks available items by purpose, recency, favorite status and historical ratings, with explanation and rotation. No duplicate shared item in a couple recommendation.
- Existing photo storage/compression unchanged. No live hosting or D1/R2 deployment performed.

## v0.5.0 — Outfit Planner
- Calendar for Anh, Bé or both. Plan from existing outfits, Outfit Today or manual selection; edit/delete unconfirmed plans.
- Plans do not count as wear history until explicitly confirmed on/after the planned date. Repeated confirmation blocked.
- Laundry removed from UI and recommendations. Existing laundry statuses normalized to in-use; inactive items remain inactive. Old backups gain an empty plans array.
- Photo compression unchanged; shared hosting still pending. Logic smoke tests passed, real browser/device testing pending.

## v1.0.0 RC1 — Planned feature set

| Scope | Status |
| --- | --- |
| v0.6 Advanced Personal Stylist | Implemented: rule-based color compatibility, style and history ranking, ratings |
| v0.7 Fashion Analytics | Implemented: period/owner filters, wear counts, cost per wear, purposes and monthly usage |
| v0.8 Couple Outfit | Implemented: matching/harmonious/independent palettes, no shared-item overlap |
| v0.9 Performance and sync | Implemented: lazy images, pagination, storage-size display, stale-tab protection, server revision checks |
| v1.0 Release | RC1 only; 11 local logic checks passed. Browser/iPhone/model/hosted integration testing outstanding |

Photos keep the existing compression and localStorage design, as agreed. Separate R2/IndexedDB storage is deferred. Hosted D1 still has a 1.8 MB snapshot limit; production hosting and private email grants are not deployed. Do not describe these as live features. Supabase invitation branch remains obsolete. No laundry management.

Run `node tests/smoke.cjs` from repository root. See [release checklist](docs/RELEASE_CHECKLIST.md).

### Shun Home sync standard
LocalStorage + D1, automatic sync after edits / return / reconnect, manual sync and recoverable conflict resolution. Two authorized emails share one closet. Run `node tests/smoke.cjs` and `node tests/sync.cjs` (11 + 7 checks passed in simulation). Actual managed hosting and private access grants remain pending.

### Sync settings UI
The Settings page now exposes the same device sync controls as Shun Home directly: enable, sync now, disable, conflict review and backup download. Static GitHub Pages shows the enable entry and a truthful unavailable notice; cloud sync requires the managed hosting deployment and private membership grants. Both static and hosted UI states were checked in simulation.



### Tách nền trang phục (RC10)

Trong màn hình thêm hoặc sửa item (kể cả thêm từ ảnh outfit), căn vùng rồi chọn **Xóa nền AI**. Kết quả ảnh trong suốt (WebP/PNG) được lưu dưới dạng ảnh item, ảnh trước khi tách có thể khôi phục. Đồng bộ và sao lưu giữ cả hai ảnh. Mô hình [BRIA RMBG-1.4](https://huggingface.co/briaai/RMBG-1.4) dùng qua Transformers.js 3.8.1, giấy phép sử dụng phi thương mại; suy luận WebAssembly trên thiết bị, lần đầu cần tải khoảng 45 MB. Nút **Nền trơn** là tùy chọn nhẹ cho nền đồng nhất, không dùng AI. Không có API tính phí mới.

### Tủ treo tương tác (RC11)

![Mockup Interactive Wardrobe Rail](docs/mockup-wardrobe-rail.jpg)

Trong **Tủ đồ**, chọn **Tủ treo** để duyệt trang phục trên thanh treo; dùng vuốt ngang, chạm trực tiếp hoặc nút mũi tên. Món đang chọn xoay chính diện, có thể mở Chi tiết, yêu thích hoặc Phối đồ. Giày/túi/phụ kiện dùng kệ. Chọn **Lưới** để về giao diện cũ. Chế độ được nhớ trên thiết bị. Ảnh sử dụng từ dữ liệu tủ đồ hiện có, không chèn ảnh mẫu; ảnh JPEG có đường dẫn đến công cụ tách nền của RC10. Không thay đổi dữ liệu, đồng bộ hoặc sao lưu.

### RC12 — Vuốt tủ treo

Vuốt/kéo trực tiếp trên thanh treo; kéo dài để lướt nhiều món, thả tay để căn món vào giữa. Trên màn hình cảm ứng, nút mũi tên được ẩn; trên desktop vẫn hỗ trợ chuột, trackpad và bàn phím. Dữ liệu không thay đổi.


### RC13 — Lookbook phối đồ

Bản xem trước khi phối đồ sử dụng các ảnh item thật, bố trí theo lớp áo trong, áo khoác, quần/váy/đầm, giày và phụ kiện. Bên cạnh là từng món và bảng màu (trích từ pixel không trong suốt của ảnh tách nền nếu có; dùng màu đã khai báo khi không trích được). Xem phối đồ cá nhân/cặp đôi, gợi ý trên trang chủ, lựa chọn thủ công và outfit đã lưu. Mô phỏng 2D trên ma-nơ-canh trung tính tham chiếu khi đủ các lớp có ảnh PNG/WebP; không phải AI virtual try-on, không tính kích cỡ và độ vừa vặn. Không gửi ảnh đến dịch vụ mới, không thay đổi ảnh gốc, DB hay đồng bộ. Chạy `node tests/lookbook.cjs`.
