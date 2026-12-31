# Đặc tả Nghiệp vụ & Kế hoạch Dự án OfficeHub

## 1. Mục tiêu dự án
Xây dựng ứng dụng web quản lý tiện ích nội bộ (**OfficeHub**) cho doanh nghiệp quy mô **dưới 100 nhân viên**, nhằm tập trung hóa các quy trình vận hành hằng ngày (công việc, phòng họp, xe công ty, sáng kiến cải tiến) trên một nền tảng thống nhất, minh bạch trạng thái và có nhật ký kiểm toán (`audit`).

---

## 2. Phạm vi chức năng (4 phân hệ chính)

| Phân hệ | Route | Chức năng chính |
| :--- | :--- | :--- |
| **Quản lý công việc** | `/tasks` | Tạo việc, giao người thực hiện, đặt hạn (`due`), danh sách đầu việc (`checklist`), cập nhật tiến độ `%`, bình luận (`comments`), theo dõi quá hạn, xuất báo cáo CSV (`/api/report/tasks`). |
| **Quản lý phòng họp** | `/rooms` | Quản lý danh mục phòng (vị trí, sức chứa, thiết bị, phòng `VIP`), đặt lịch họp, hỗ trợ họp kín (`private`), ghi chú hậu cần (`logistics`), duyệt/từ chối/hủy/thu hồi lịch. |
| **Quản lý xe công ty** | `/vehicles` | Quản lý đội xe (`vehicles`) và tài xế (`drivers`), tạo đơn đăng ký xe (hoặc lưu nháp), duyệt theo cấp, điều phối xe–tài xế, hoàn tất chuyến (kèm ODO nếu bật cấu hình), xuất CSV (`/api/report/trips`). |
| **Ý tưởng cải tiến** | `/ideas` | Gửi ý tưởng theo lĩnh vực (`categories`), hỗ trợ ẩn danh với đồng nghiệp (`anonymous`), đánh giá/phản hồi (`feedback`), và chuyển ý tưởng đã duyệt sang công việc triển khai. |
| **Quản trị hệ thống** | `/admin` | Quản lý tài khoản, phòng ban, phòng họp, xe, tài xế, lĩnh vực, cấu hình chính sách hệ thống (`settings`) và nhật ký `audit`. |

---

## 3. Đối tượng sử dụng & Ma trận phân quyền (RBAC)

Các vai trò được định nghĩa và kiểm soát trực tiếp tại tầng API trong [`server.mjs`](server.mjs):

| Nhóm đối tượng | Role trong hệ thống | Quyền hạn & Phạm vi |
| :--- | :--- | :--- |
| **Admin hệ thống** | `SYS_ADMIN` | Quản lý tài khoản (`accounts`), gán role, khóa/mở tài khoản (bắt buộc giữ tối thiểu 1 `SYS_ADMIN` đang hoạt động), chỉnh sửa `settings`, xem `audit`. |
| **Admin vận hành** | `OFFICE_ADMIN` | Quản lý danh mục phòng họp, xe, tài xế; duyệt/từ chối/thu hồi lịch họp (`OVERRIDE` cần lý do ≥ 10 ký tự); điều phối xe & tài xế (`ASSIGN`); xuất báo cáo CSV. |
| **Ban giám đốc** | `BOD` | Xem toàn bộ công việc, lịch họp (kể cả họp kín), đơn xe, ý tưởng; giao việc toàn công ty; duyệt đơn xe/ý tưởng vượt cấp; xem `audit`; xuất CSV. |
| **Trưởng bộ phận** | `DEPT_MGR` | Giao việc và duyệt đơn xe cho nhân sự thuộc phòng ban của mình (`dept`); nghiệm thu công việc trong phạm vi phòng ban; xuất CSV. |
| **Đánh giá ý tưởng** | `IDEA_REVIEWER` | Xem mọi ý tưởng (kể cả ẩn danh), đánh giá và chuyển trạng thái ý tưởng, liên kết ý tưởng đã duyệt thành công việc, quản lý `categories` & `departments`. |
| **Tài xế** | `DRIVER` | Xem thông tin liên quan và xác nhận hoàn tất chuyến xe (`COMPLETE`) được phân công cho mình. |
| **Nhân viên** | `EMPLOYEE` | Xem & cập nhật công việc được giao/theo dõi, đặt phòng họp, đăng ký xe, gửi và theo dõi ý tưởng cải tiến. |

---

## 4. Yêu cầu hệ thống
- **Chức năng:** Đầy đủ luồng tạo, tra cứu, lọc theo trạng thái, cập nhật tiến độ/phê duyệt và xuất CSV.
- **Hiệu năng:** Tối ưu cho quy mô < 100 nhân viên dùng đồng thời; SQLite (`node:sqlite`) chạy đồng bộ nhẹ, frontend React 19 + Vite 8 đóng gói gọn nhẹ.
- **Bảo mật:**
  - Xác thực session qua `express-session`, mật khẩu băm an toàn, bắt buộc đổi mật khẩu lần đầu (`must_change`).
  - Kiểm soát dữ liệu nhạy cảm ở tầng truy vấn: lịch họp `private` hiển thị `"Phòng đang bận"` với người ngoài cuộc; ý tưởng `anonymous` ẩn danh tính tác giả với đồng nghiệp.
  - Ghi nhận `audit` cho các thao tác nhạy cảm (duyệt/thu hồi lịch, điều phối xe, đổi cấu hình, quản lý tài khoản).
  - Hỗ trợ mã hóa bản sao lưu bằng `BACKUP_ENCRYPTION_KEY`.
- **Phân quyền:** Thực thi ở cả API (`requireRole`, `taskScope`) và giao diện người dùng.
- **Tính dễ sử dụng:** Giao diện `shadcn/ui` tối giản, hỗ trợ Light/Dark mode, responsive trên cả desktop và thiết bị di động, có bộ lọc và tìm kiếm nhanh.
- **Khả năng mở rộng:** Các chính sách vận hành được tách ra bảng `settings` động để `SYS_ADMIN` cấu hình mà không cần sửa mã nguồn.

---

## 5. Quy tắc nghiệp vụ & Kiểm soát dữ liệu

### 5.1. Quản lý công việc
- Chỉ `BOD` hoặc `DEPT_MGR` được tạo và giao việc; `DEPT_MGR` chỉ giao cho nhân viên cùng phòng ban (`dept`).
- Tiến độ tự động tính theo tỷ lệ hoàn thành `checklist` (nếu có) hoặc giá trị `progress` trong khoảng `0–100`.
- Nếu `task_require_review` được bật, nhân viên tự chuyển trạng thái `DONE` sẽ được đưa về `IN_REVIEW` để quản lý nghiệm thu.

### 5.2. Quản lý phòng họp
- Phòng thường hoặc phòng `VIP` đi qua luồng duyệt (`PENDING` → `APPROVED` / `REJECTED` / `CANCELLED`).
- Chỉ chủ lịch được hủy (`CANCEL`); chỉ `OFFICE_ADMIN` được duyệt, từ chối hoặc thu hồi (`OVERRIDE` bắt buộc lý do ≥ 10 ký tự và ghi `audit`).

### 5.3. Quản lý xe công ty
- Hỗ trợ chế độ duyệt 1 cấp hoặc 2 cấp (`vehicle_approval_mode`: `PENDING_MANAGER` → `PENDING_OFFICE` → `ASSIGNED` → `COMPLETED`).
- Không cho phép tự duyệt đơn của chính mình.
- Khi điều phối (`ASSIGN`): kiểm tra xe & tài xế ở trạng thái `ACTIVE`, kiểm tra số khách (`count <= seats - 1`), chống trùng lịch có cộng khoảng đệm `vehicle_buffer_minutes`.
- Khi hoàn tất (`COMPLETE`): bắt buộc nhập số `odo` nếu `vehicle_require_odo` được bật.

### 5.4. Tiếp nhận ý tưởng cải tiến
- Luồng trạng thái: `DRAFT` → `SUBMITTED` → `UNDER_REVIEW` / `NEED_INFO` → `APPROVED` / `REJECTED` → `IMPLEMENTING` → `IMPLEMENTED`.
- Tác giả không thể tự duyệt ý tưởng của chính mình (trừ `BOD`).
- Chỉ ý tưởng ở trạng thái `APPROVED` hoặc `IMPLEMENTING` mới được phép chuyển sang công việc triển khai.

---

## 6. Kế hoạch dự án & Giai đoạn phát triển

### Công nghệ sử dụng
- **Backend:** Node.js, Express 5, `express-session`, SQLite (`node:sqlite`).
- **Frontend:** React 19, Vite 8, Tailwind CSS v4, `shadcn/ui` (Radix UI primitives), `lucide-react`.
- **Vận hành & DB CLI:** `scripts.mjs` (`migrate`, `seed`, `backup`, `restore`, `recover`).

### Các giai đoạn triển khai
1. **Giai đoạn 1 — Nền tảng & MVP (Đã hoàn thành):**
   - Schema SQLite & dữ liệu mẫu ([`db.mjs`](db.mjs), [`scripts.mjs`](scripts.mjs)).
   - Toàn bộ API RBAC & quy trình nghiệp vụ ([`server.mjs`](server.mjs)).
   - Giao diện `shadcn/ui` hoàn chỉnh, Light/Dark mode, bộ lọc nhanh ([`src.jsx`](src.jsx)).
2. **Giai đoạn 2 — Hoàn thiện các hạng mục MVP còn thiếu (Kế tiếp):**
   - Giao diện chuyển trực tiếp Ý tưởng đã duyệt thành Công việc.
   - Giao diện chỉnh sửa/cập nhật bản ghi danh mục trong `/admin` (hiện mới hỗ trợ tạo mới).
   - Giao diện lịch tuần cho phòng họp và xe công ty.
   - Giao diện đính kèm tệp (attachments).
3. **Giai đoạn 3 — Kiểm thử tích hợp & UAT:**
   - Bổ sung integration test cho toàn bộ API phân quyền, chống trùng lịch, luồng duyệt 2 cấp và sao lưu/khôi phục.
4. **Giai đoạn 4 — Triển khai Production:**
   - Đặt `OFFICEHUB_DEMO=false`, cấu hình `COOKIE_SECURE=true` sau reverse proxy HTTPS, thiết lập lịch backup tự động.

---

## 7. Quản lý rủi ro

| Nhóm rủi ro | Mô tả | Biện pháp kiểm soát |
| :--- | :--- | :--- |
| **Thay đổi quy trình duyệt** | Doanh nghiệp đổi từ duyệt xe 2 cấp sang 1 cấp hoặc đổi thời gian đệm giữa chuyến. | Tách toàn bộ tham số vào `settings` động (`vehicle_approval_mode`, `vehicle_buffer_minutes`, `task_require_review`, `vehicle_require_odo`). |
| **Trùng lịch & Xung đột dữ liệu** | Hai người đặt/điều phối cùng một xe hoặc tài xế tại cùng thời điểm. | Xử lý trong `transaction()` SQLite kèm kiểm tra khoảng thời gian có buffer trước khi cập nhật `ASSIGNED`. |
| **Tiến độ Giai đoạn 2** | Phát sinh yêu cầu giao diện phức tạp ở lịch tuần/đính kèm. | Triển khai cuốn chiếu theo thứ tự ưu tiên: sửa danh mục & chuyển ý tưởng → lịch tuần → đính kèm. |
| **Bảo mật vận hành** | Quên tắt chế độ demo hoặc lộ file backup SQLite. | Bắt buộc checklist pre-release: `OFFICEHUB_DEMO=false`, bật `COOKIE_SECURE=true`, đặt `BACKUP_ENCRYPTION_KEY`. |

---

## 8. Tiêu chí nghiệm thu
1. **Đầy đủ chức năng:** 4 phân hệ chính và trang Quản trị hoạt động ổn định trên desktop và mobile.
2. **Đúng quy tắc nghiệp vụ & phân quyền:** Kiểm chứng các case chặn quyền chéo phòng ban, tự duyệt đơn, trùng lịch xe/tài xế, ẩn họp kín và ẩn danh ý tưởng.
3. **Kiểm thử & Build:** `npm run build` thành công không cảnh báo; toàn bộ test suite (`npm test`) đạt 100% pass.
4. **Sao lưu & Khôi phục:** Thực thi thành công `npm run db:migrate`, `npm run db:backup`, `npm run db:restore` và `npm run admin:recover`.
5. **Trải nghiệm người dùng:** Giao diện nhất quán Light/Dark mode, thông báo lỗi/thành công rõ ràng bằng tiếng Việt.
