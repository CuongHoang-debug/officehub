# OfficeHub

Ứng dụng quản lý nội bộ dùng Node.js 24, Express, SQLite và React.

## Chạy local

    npm install
    npm run db:migrate
    npm run db:seed
    npm run build
    npm start

Truy cập http://localhost:3000. Email mẫu có dạng admin@officehub.local. Mật khẩu OfficeHub123! cho các tài khoản admin, bod, manager, office, reviewer, employee, tech, driver, manager2.

## Cấu hình

Biến môi trường PORT, OFFICEHUB_DATA, NODE_ENV và OFFICEHUB_DEMO được đọc từ tiến trình. .env.example là mẫu tham khảo. Tắt demo khi triển khai thật.

## Sao lưu

    npm run db:backup
    npm run db:restore -- backups/ten-ban-sao.backup
    npm run admin:recover -- admin@officehub.local

Khôi phục vào restored hoặc RESTORE_DIR. Có thể đặt BACKUP_ENCRYPTION_KEY để mã hóa bản sao lưu.

## Kiểm thử

Chạy npm test. MVP còn thiếu giao diện đính kèm, chuyển ý tưởng thành công việc, chỉnh sửa danh mục và lịch tuần. Bộ kiểm thử hiện chỉ kiểm tra dữ liệu mẫu và cấu hình mặc định. Cần hoàn thiện kiểm thử tích hợp và đánh giá trước khi triển khai thật.
