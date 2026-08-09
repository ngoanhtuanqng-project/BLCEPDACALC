# BLC EPDA Calculator Demo & Port Cost Estimator ⚓

Một ứng dụng web mẫu (Demo Standalone) độc lập hoàn toàn khỏi BLC Tools, nhưng **được nạp 100% dữ liệu gốc, công thức tariff và danh mục chi phí chính xác từ bộ dữ liệu `epdaData.js` của hệ thống BLC Marine Tools**!

## ✨ Tích Hợp Dữ Liệu Thực Tế của BLC Tools (Why Accurate & WOW?)
1. **Danh Sách Cảng Vụ Chuẩn (Dung Quat & Commercial Ports):**
   - Tích hợp đúng các cảng vụ trong hệ thống BLC: **PTSC Dung Quat Port**, **Gemadept Dung Quat**, **Hao Hung Port**, **Hoa Phat Iron & Steel Terminal**, **Dung Quat Shipyard (DQSY)**, và **Anchorage Zone**.
   - Mục đích gọi cảng: *Discharging* (Dỡ hàng), *Loading* (Xếp hàng), *Dry Docking* (Sửa chữa), *Anchoring* (Neo chờ).
2. **Định Mức Tariffs & Công Thức Chuẩn BLC (From `epdaData.js`):**
   - **Phí Trọng Tải (Tonnage Dues In/Out):** `$0.034 / GRT × 2 lượt`.
   - **Phí Thủ Tục (Maritime Formality & Clearance):** `$50.00 / call`.
   - **Phí Bảo Đảm Hàng Hải (Navigation Aids Dues):** `$0.058 / GRT × 2 lượt`.
   - **Phí Neo Đậu Bến (Berthage Charges):** `$0.0031 / GRT / hour` (Mặc định 36 giờ lưu bến theo hệ thống).
   - **Phí Buộc/Tháo Dây (Mooring & Unmooring):** `$68.00 / lượt × 2 lượt`.
   - **Phí Thu Gom Rác (Garbage Collection):** `$15.00 / lần × 2 lần`.
   - **Phí Hoa Tiêu (Pilotage Fees):** `$0.0045 / GRT / N.Mile × 5 N.Miles × 2 lượt` (Áp dụng mức tối thiểu **$600.00 USD**).
   - **Phí Lai Dắt (Tugboat Assistance):** `$500.00 / operation × 2 lượt`.
   - **Phí Kiểm Dịch Y Tế (Quarantine Inspection):** Áp dụng logic chuẩn BLC: Tàu có Trọng tải `GRT > 10,000 GT` có giá `$110.00`, tàu nhỏ hơn áp dụng giá `$50.00` × 2 lượt!
   - **Phí Đại Lý (Port Agency Fee):** Trọn gói `$1,500.00 USD`.
   - **Phí Giao Thông (Transport Fee):** `$200.00 USD`.
   - **Chi Phí Tùy Chọn Dự Phòng (Optional / Excluded References):** Gas Free Inspection (`$65.00`), Off-hire Bunker Survey (`$450.00`) được tích hợp dưới dạng tắt toggle công tắc (chỉ mang tính chất báo giá tham khảo Reference).
3. **Hiệu Ứng Giao Diện Đột Phá (Modern SaaS Dashboard):**
   - Nền Obsidian Dark sâu lắng kết hợp viền **Neon Cyan** và Glassmorphic cards.
   - Khi chọn mẫu tàu khác nhau (Bulk Carrier 35,000 GT vs Oil Tanker 8,500 GT), toàn bộ phí Trọng tải, Bảo đảm Hàng hải, Hoa tiêu và Kiểm dịch đều **Tự động tính lại theo trọng tải (Real-time reactivity)**!
   - Nhấp chuột trực tiếp vào các ô Đơn giá (Rate) để chỉnh sửa tay nhạy bén như Excel.
4. **Trích Xuất Hóa Đơn Báo Giá Proforma A4 Nền Trắng (Proforma Ready):**
   - Bấm **"Export A4 PDF"** hoặc **"APPROVE EPDA"**, giao diện lập tức chuyển đổi thành Hóa đơn báo giá chuẩn A4 cho **BLC SHIPPING & PORT AGENCY**, sẵn sàng để gửi khách hàng hoặc xuất PDF trực tiếp từ trình duyệt!

## 🚀 Cách Mở Và Trải Nghiệm (Zero Setup)
Đây là ứng dụng web hoàn chỉnh chạy trên **Vanilla HTML / Modern CSS / JS tốc độ cao**:
- Truy cập thư mục: `E:\CREATION\scratch\blc-tools\epda-demo-app\`
- Mở nháy đúp file **`index.html`** bằng trình duyệt bất kỳ (Google Chrome, Microsoft Edge) hoặc Live Server trong VS Code!
