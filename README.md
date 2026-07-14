# 🍃 Thái Nguyên TeaGIS — Nền tảng chuyển đổi số ngành chè

Prototype **trình diễn toàn diện** hệ thống chuyển đổi số ngành chè tỉnh Thái Nguyên — thể hiện toàn bộ chuỗi dữ liệu:

> **Vùng trồng → Hộ sản xuất → HTX → Nhật ký canh tác → Thu hoạch → Lô nguyên liệu → Chế biến → Mẻ sản xuất → Kiểm soát chất lượng → Kho → Đóng gói → Sản phẩm OCOP → Phân phối → Truy xuất nguồn gốc → Điều hành & giám sát.**

100% **HTML + CSS + JavaScript thuần** · Không backend · Dữ liệu JSON liên kết bằng ID · Triển khai trực tiếp lên **GitHub Pages**.

---

## 🚀 Chạy thử

```bash
# cần chạy qua HTTP server (không mở file:// vì dùng fetch đọc JSON)
python3 -m http.server 8080     # rồi mở http://localhost:8080
```

## 🌐 Deploy GitHub Pages
1. Push toàn bộ thư mục lên nhánh `main`.
2. **Settings → Pages → Source: `main` / root**.
3. Truy cập `https://<user>.github.io/<repo>/`. (Đã có `.nojekyll`.)

> Cần Internet để hiển thị bản đồ Leaflet, ảnh minh hoạ (picsum) và mã QR (qrserver).

---

## 🧭 20 module (Portal IOC)

| # | Module | Trang | Điểm nhấn |
|---|--------|-------|-----------|
| 1 | Tổng quan điều hành | `dashboard.html` | 16 KPI + 14 biểu đồ + heatmap, **bộ lọc động** cập nhật toàn dashboard |
| 2 | Bản đồ ngành chè | `webgis.html` | Leaflet: 120 polygon, marker HTX/DN, tô màu theo chứng nhận/NDVI/OCOP, popup hồ sơ |
| 3 | Cảnh báo rủi ro | `alerts.html` | **War Room** — bản đồ cảnh báo, biểu đồ mức độ, xử lý/đóng cảnh báo |
| 4 | Vùng trồng | `regions.html` → `region-profile.html` | Hồ sơ số vùng trồng (thông tin, pháp lý, sản xuất, không gian, kiểm tra) |
| 5 | Chủ thể sản xuất | `actors.html` | 555 chủ thể + **mạng liên kết chuỗi** (canvas) |
| 6 | HTX & doanh nghiệp | `cooperatives.html`, `companies.html` | Danh bạ, sản lượng, liên kết |
| 7 | Nhật ký canh tác | `cultivation.html` | 500 bản ghi, cảnh báo vật tư & cách ly |
| 8 | Thu hoạch & lô NL | `harvest.html` | Lô thu hoạch ⇄ lô nguyên liệu, gộp/tách, cảnh báo nguồn gốc |
| 9 | Vùng chè thông minh | `smart-farms.html` | **IoT dashboard** — cảm biến, biểu đồ 24h/7d, **mô phỏng hạn** end-to-end |
| 10 | Cơ sở chế biến | `processing.html` | 10 cơ sở + sơ đồ quy trình 8 công đoạn |
| 11 | Lô & mẻ sản xuất | `batches.html` | Hồ sơ mẻ điện tử, thông số từng công đoạn, tạm giữ/giải phóng |
| 12 | Kiểm soát chất lượng | `quality.html` | 100 phiếu KN, đạt/không đạt, kịch bản tạm giữ |
| 13 | Kho & đơn hàng | `warehouse.html` | Tồn kho, cảnh báo, đơn hàng nội địa/xuất khẩu + biểu đồ |
| 14 | Truy xuất nguồn gốc | `traceability.html`, `trace-public.html` | Trang **truy xuất công khai** cho người tiêu dùng (mobile) |
| 15 | Truy xuất chuỗi | `genealogy.html` | **Genealogy 2 chiều**: SP ⇄ mẻ ⇄ lô ⇄ vùng ⇄ hộ |
| 16 | OCOP & chứng nhận | `ocop.html` | SP OCOP + chứng nhận, cảnh báo sắp hết hạn |
| 17 | Bộ mã định danh | `id-registry.html` | Tra cứu, sinh mã, kiểm tra trùng, cây quan hệ, QR |
| 18 | UAV & vệ tinh | `remote-sensing.html` | Chuyến bay UAV (slider trước/sau), ảnh vệ tinh đa lớp, NDVI 12 tháng |
| 19 | AI nhận diện sâu bệnh | `ai-pest.html` | Upload ảnh → phân tích → vùng nghi ngờ → khuyến nghị (mô phỏng) |
| 20 | Kiểm tra & giám sát | `inspections.html` | Quy trình kiểm tra số, checklist, biên bản điện tử |
| + | Kênh phản ánh | `feedback.html` | Tiếp nhận → phân loại → xử lý → phản hồi |
| + | Báo cáo thống kê | `reports.html` | 6 loại báo cáo, xuất CSV/PDF, bộ chỉ tiêu CĐS |
| + | Trung tâm dữ liệu & API | `data-catalog.html` | Data Catalog + API docs `GET /api/v1/*` (Try it) |
| + | Quản trị hệ thống | `admin.html` | Chất lượng DL, CRUD, phân quyền, nhật ký thay đổi |
| + | Kiến trúc / Lộ trình / Hiệu quả | `architecture.html`, `roadmap.html`, `impact.html` | Trang trình bày cho lãnh đạo |

**Tính năng xuyên suốt (mọi trang):** tìm kiếm toàn hệ thống · chọn địa bàn/thời gian · trung tâm thông báo · **Trợ lý AI** (rule-based trên JSON) · chuyển **VI/EN** · **dark/light** · **Switch Role** (11 vai trò) · **Demo Scenarios** · breadcrumb · toast · confirm dialog · skeleton · empty state.

---

## 👥 Tài khoản demo theo vai trò

Không cần đăng nhập — dùng nút **hồ sơ (góc phải header) → Switch Role** để trình diễn:

| Vai trò | Trọng tâm giao diện |
|---------|--------------------|
| Quản trị hệ thống | Toàn quyền, quản trị dữ liệu, phân quyền |
| Lãnh đạo tỉnh | Dashboard điều hành, báo cáo, bản đồ |
| Sở Nông nghiệp & MT | Vùng trồng, mã số, kiểm tra, cảnh báo |
| Sở Khoa học & CN | Chứng nhận, tiêu chuẩn, dữ liệu |
| Sở Công Thương | OCOP, kho, đơn hàng, thị trường |
| UBND xã/phường | Chủ thể, kiểm tra địa bàn |
| Cán bộ kiểm tra | Kiểm tra hiện trường, cảnh báo |
| Hợp tác xã | Thành viên, vùng NL, thu hoạch |
| Doanh nghiệp | Chế biến, mẻ, kho, sản phẩm |
| Hộ sản xuất | Nhật ký canh tác (giao diện mobile) |
| Người tiêu dùng | Trang truy xuất công khai `trace-public.html` |

---

## 🎬 6 kịch bản trình diễn (nút **Demo Scenario** trên header)

1. **Truy xuất một sản phẩm** — QR → mẻ → lô NL → vùng trồng → nhật ký → kiểm nghiệm (`genealogy.html`)
2. **Cảnh báo vùng chè thiếu nước** — cảm biến ↓ độ ẩm → AI đề xuất tưới → tạo nhiệm vụ → HTX xác nhận → đóng cảnh báo (`smart-farms.html?demo=drought`)
3. **Lô không đạt chất lượng** — KN không đạt → tạm giữ → khóa kho → kiểm nghiệm lại (`quality.html?demo=fail`)
4. **Chứng nhận sắp hết hạn** — cảnh báo → hồ sơ → nhiệm vụ gia hạn (`ocop.html?demo=expiring`)
5. **Kiểm tra hiện trường** — kế hoạch → checklist → GPS → biên bản (`inspections.html?demo=new`)
6. **Báo cáo lãnh đạo** — lọc địa bàn/thời gian → KPI → AI tóm tắt → xuất PDF (`reports.html?demo=leader`)

---

## 📊 Dữ liệu mẫu liên kết (`/data`)

Sinh bằng `node tools/generate-data.js` (seed cố định — tái lập 100%). Mọi bản ghi liên kết bằng ID theo bộ mã thống nhất (`TN-TEA-REG-*`, `TN-HRV-*`, `TN-MAT-*`, `TN-BAT-*`, `TN-PRD-*`, `TN-IOT-*`, `TN-ALR-*`, `TN-INS-*`…).

| Tệp | Bản ghi | | Tệp | Bản ghi |
|-----|--------|-|-----|--------|
| `tea_regions` | 120 | | `qc_samples` | 100 |
| `actors` (hộ/HTX/DN/CS) | 555 | | `certifications` | 132 |
| `farmers` | 500 | | `sensors` (IoT) | 30 |
| `cooperatives` | 30 | | `smart_farms` | 5 |
| `companies` | 15 | | `uav` | 20 |
| `processors` | 10 | | `satellite` + `ndvi_monthly` | 14 + 14 |
| `cultivation_logs` | 500 | | `inspections` | 80 |
| `harvest_lots` | 150 | | `alerts` | 50 |
| `material_lots` | 74 | | `feedback` | 30 |
| `batches` | 48 | | `inventory` / `orders` | 40 / 60 |
| `products` (OCOP 20) | 40 | | `traceability` / `stats` / `data_catalog` | 40 / 1 / 18 |

Địa danh: Tân Cương, Phúc Xuân, Phúc Trìu, La Bằng, Trại Cài, Đại Từ, Đồng Hỷ, Võ Nhai, Định Hóa, Phú Lương, Phú Bình, Sông Công, Phổ Yên, TP Thái Nguyên. ~13.600 ha. *Không dùng dữ liệu cá nhân thật.*

---

## 🗂️ Cấu trúc thư mục

```
che/
├── index.html                    # Landing
├── dashboard.html … admin.html   # 20 module + trang trình bày (28 trang)
├── region-profile.html           # Hồ sơ số vùng trồng
├── trace-public.html             # Truy xuất công khai (người tiêu dùng)
├── assets/
│   ├── css/style.css             # Design system (green/white, dark/light)
│   └── js/
│       ├── app.js                # Core: shell, nav, i18n, roles, AI, notifications,
│       │                         #       scenarios, collection engine, helpers
│       ├── dashboard.js, webgis.js, alerts.js, smart-farms.js,
│       ├── genealogy.js, remote-sensing.js, region-profile.js,
│       └── … (mỗi module 1 file, phần lớn dùng chung engine `TG.collection`)
├── data/                         # 27 tệp JSON liên kết
├── tools/generate-data.js        # Bộ sinh dữ liệu có seed
├── .nojekyll
└── README.md
```

**Công nghệ:** Leaflet (bản đồ) · Chart.js (biểu đồ) · Font Awesome · font Plus Jakarta Sans + Be Vietnam Pro — tất cả qua CDN. Fake API đọc `/data/*.json` qua `fetch()`.

---

## ✅ Chất lượng
- Đã kiểm thử **41 trang bằng trình duyệt headless — 0 lỗi console**, không link hỏng, mọi nút/bộ lọc/popup/modal đều hoạt động.
- Responsive desktop/tablet/mobile; tối ưu màn hình trình chiếu 1920×1080.

*© 2026 · Thai Nguyen Digital Tea Platform · Prototype — dữ liệu mô phỏng phục vụ trình diễn.*
