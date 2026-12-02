# Thiết kế MVP: Website Tạo CV và Portfolio cho Sinh viên Software

**Ngày:** 2026-12-02  
**Tài liệu gốc:** `# SPEC-02 Website tạo CV và portfol.md`  
**Quy mô:** Dự án mới (Project — 7 module MVP)

---

## 1. Mục tiêu & Lý do (Intent & Why)
- **Bài toán:** Sinh viên và người mới học Software cần giới thiệu năng lực qua cả **CV bản in (PDF)** lẫn **trang portfolio trực tuyến**, nhưng thường gặp khó khăn khi diễn đạt mô tả dự án chuyên nghiệp và phải nhập lại dữ liệu nhiều lần ở nhiều công cụ khác nhau.
- **Giải pháp:** Xây dựng một nền tảng web cho phép sinh viên **nhập dữ liệu một lần**, dùng AI biên tập lại mô tả dự án từ thông tin thật, xem trước và xuất CV PDF, đồng thời xuất bản ngay trang portfolio cá nhân có đường dẫn công khai thân thiện trên điện thoại.

## 2. Mục tiêu, Phi mục tiêu & Điều cần tránh (Goals, Non-goals, Anti-goals)

### Goals (Mục tiêu MVP)
- Sinh viên đăng ký/đăng nhập đơn giản bằng **Email/Mật khẩu** và quản lý hồ sơ cá nhân tập trung.
- Nhập thông tin một lần (thông tin cá nhân, học vấn, kỹ năng, kinh nghiệm/hoạt động, dự án) và sử dụng đồng bộ cho cả CV lẫn Public Portfolio.
- Có **AI Editor** biên tập trực tiếp từng mô tả dự án dựa trên dữ liệu thật do người dùng nhập, hiển thị so sánh trước/sau để người dùng tự duyệt.
- Chọn giữa **2 mẫu CV cố định** (tối giản chuẩn ATS và hiện đại cho ngành Tech), xem trước trực tiếp và xuất PDF qua **CSS Print**.
- Có trang **Public Portfolio** (`/u/[username]`) render tốt trên điện thoại, hỗ trợ bật/tắt trạng thái công khai.
- Hỗ trợ upload **ảnh tĩnh** (avatar và 1–3 ảnh chụp màn hình cho mỗi dự án) kèm link GitHub / Live Demo.
- Nghiệm thu đầy đủ các luồng cốt lõi và deploy hoạt động thực tế trên Vercel + Supabase.

### Non-goals (Không làm trong MVP)
- Kéo-thả bố cục CV tự do (drag-and-drop builder).
- Upload hoặc lưu trữ video demo, file PDF chứng chỉ, hoặc tệp đính kèm nặng.
- Đăng nhập OAuth (Google/GitHub) — chỉ dùng Email/Mật khẩu ở MVP.
- AI chat/hỏi-đáp nhiều lượt để tự sinh toàn bộ CV từ con số 0.
- Xuất PDF phía server bằng headless browser (Puppeteer/Playwright).
- Hệ thống thanh toán, gói trả phí, hoặc nhiều hồ sơ/CV khác nhau cho cùng 1 tài khoản (MVP: 1 tài khoản = 1 hồ sơ chính).

### Anti-goals (Thất bại về mặt sản phẩm dù kỹ thuật chạy được)
- **AI bịa đặt thông tin:** AI tự thêm số liệu, thành tích, vai trò hoặc kinh nghiệm mà sinh viên không nhập.
- **Sai lệch dữ liệu giữa CV và Portfolio:** Sửa ở biểu mẫu nhưng bản in PDF hoặc trang public không cập nhật theo.
- **Vỡ giao diện khi in hoặc xem trên mobile:** CV xuất PDF bị cắt trang lộn xộn, chữ biến thành ảnh không copy được, hoặc trang portfolio bị tràn ngang trên điện thoại.

## 3. Ràng buộc (Constraints)
- **Hạ tầng:** Sử dụng **Supabase** (Auth Email/Mật khẩu, Postgres Database + RLS, Storage cho ảnh tĩnh).
- **Ngôn ngữ đầu ra (CV, Portfolio, AI):** Cố định **Tiếng Anh** cho các tiêu đề mục trên 2 mẫu CV, trang Public Portfolio và đầu ra biên tập của `AI editor` (giao diện điều khiển/hướng dẫn cho sinh viên vẫn có thể dùng tiếng Việt hoặc tiếng Anh tùy builder).
- **Truyền thông tin AI:** API key của dịch vụ AI tuyệt đối không lộ ra client; mọi lời gọi AI đi qua backend/API route.
- **Xuất PDF:** Sử dụng **CSS `@media print`** từ trình duyệt để đảm bảo chữ sắc nét (vector, copy được) và không tốn tài nguyên server.
- **Phạm vi dữ liệu Media:** Chỉ ảnh tĩnh (avatar + tối đa 1–3 ảnh/dự án), giới hạn dung lượng hợp lý để phù hợp gói miễn phí.

## 4. Các phương án kiến trúc đã cân nhắc (Approaches)

1. **Phương án 1: React (Vite) + Supabase + Serverless Function (cho AI)**
   - *Mô tả:* Frontend React thuần (CSR) gọi trực tiếp Supabase; chỉ tách 1 hàm serverless nhỏ (Edge Function hoặc Vercel Function) cho `AI editor`.
   - *Đánh đổi:* Dễ học, ít khái niệm mới; nhưng trang `public portfolio` là CSR nên khi chia sẻ link lên mạng xã hội/LinkedIn sẽ thiếu thẻ preview (OpenGraph) và chậm hơn trên thiết bị yếu.

2. **Phương án 2: Next.js (App Router) + Supabase — [ĐÃ CHỌN]**
   - *Mô tả:* Dùng Next.js (React) làm nền tảng thống nhất cho cả giao diện và API Route của `AI editor`. Giao diện biên tập/preview/CSS Print chạy ở Client Component; trang `public portfolio` (`/u/[username]`) render phía server (SSR) đọc dữ liệu từ Supabase.
   - *Lý do chọn:* Đáp ứng tốt nhất cả `public portfolio` (tải nhanh trên mobile, chuẩn SEO/OpenGraph khi gửi link cho nhà tuyển dụng) lẫn `AI editor` (giấu API key ngay trong API Route cùng repo), dễ deploy 1 lần lên Vercel.

3. **Phương án 3: React (Vite) + Backend Node.js/Express riêng + Supabase**
   - *Mô tả:* Viết thêm server Node.js/Express bọc toàn bộ Auth, Profile, Media và AI trước khi gọi Supabase.
   - *Đánh đổi:* Dư thừa vì Supabase đã cung cấp sẵn Auth, Database API và Storage; tốn công vận hành và dễ gặp tình trạng server miễn phí bị ngủ đông.

## 5. Thiết kế chi tiết 7 module MVP (Theo các quyết định đã chốt)

1. **Module `auth`**
   - Đăng ký, đăng nhập, đăng xuất bằng **Email/Mật khẩu** thông qua Supabase Auth.
   - Bảo vệ các trang quản lý hồ sơ (chỉ người dùng đã đăng nhập mới truy cập và chỉnh sửa được dữ liệu của mình).
   - Người dùng thiết lập `username` (slug duy nhất) cho đường dẫn portfolio công khai.

2. **Module `profile`**
   - Biểu mẫu nhập liệu một lần gồm các phần: Thông tin cá nhân (họ tên, tiêu đề/vị trí mong muốn, giới thiệu ngắn, email/liên hệ, GitHub/LinkedIn), Học vấn, Kỹ năng, Kinh nghiệm/Hoạt động, Dự án cá nhân (tên dự án, vai trò, công nghệ, mô tả, link GitHub, link Live Demo).
   - Lưu trữ trên Supabase Postgres kèm Row Level Security (RLS) để chỉ chủ sở hữu được sửa/xóa.

3. **Module `AI editor`**
   - Hoạt động theo cơ chế **Inline Rewrite & So sánh** ngay trên từng mục dự án trong form `profile`.
   - Người dùng nhập mô tả thô rồi bấm **"AI biên tập"**. Backend API Route (`/api/ai/rewrite`) gửi prompt kèm dữ liệu thô với ràng buộc nghiêm ngặt: biên tập sang **Tiếng Anh** chuyên nghiệp, súc tích theo ngữ cảnh kỹ thuật phần mềm; **tuyệt đối không thêm số liệu, thành tích, công nghệ hay vai trò không có trong đầu vào**.
   - Giao diện hiển thị bản gốc và bản AI đề xuất để người dùng bấm **Áp dụng** hoặc tự chỉnh sửa lại trước khi lưu.

4. **Module `template & preview`**
   - Cung cấp **2 mẫu CV cố định bằng Tiếng Anh** (ví dụ: *Clean ATS* tối giản và *Modern Tech* hiện đại với các mục *Summary, Skills, Experience, Projects, Education*).
   - Xem trước trực tiếp (Live Preview) đồng bộ với dữ liệu `profile`.
   - Nút **Xuất PDF** sử dụng CSS `@media print` chuẩn khổ A4, ẩn thanh điều hướng/nút bấm khi in, giữ text có thể chọn/copy.

5. **Module `public portfolio`**
   - Đường dẫn công khai `/u/[username]` render phía server (Next.js App Router).
   - Giao diện responsive ưu tiên hiển thị tốt trên điện thoại và desktop, lấy cùng nguồn dữ liệu với CV.
   - Cho phép chủ sở hữu bật/tắt trạng thái công khai (`is_public`); nếu tắt hoặc không tồn tại `username`, trả về trang 404/thông báo phù hợp.

6. **Module `media`**
   - Upload **ảnh tĩnh** lên Supabase Storage: 1 ảnh đại diện (avatar) và tối đa 1–3 ảnh chụp màn hình (screenshot/thumbnail) cho mỗi dự án.
   - Kiểm tra định dạng ảnh hợp lệ và giới hạn kích thước tệp phía client lẫn storage policy.

7. **Module `nghiệm thu và deploy`**
   - Kiểm thử nghiệm thu các luồng chính: Đăng ký/đăng nhập -> Nhập profile & upload ảnh -> Dùng AI biên tập (kiểm tra không bịa thông tin) -> Đổi 2 mẫu CV & xuất PDF -> Mở link `/u/[username]` trên mobile và ẩn danh.
   - Deploy ứng dụng Next.js lên **Vercel**, kết nối với dự án **Supabase** (biến môi trường tách biệt cho production).

## 6. Phần để đội ngũ triển khai (Builder) tự quyết định
- Cấu trúc bảng Postgres chi tiết, kiểu dữ liệu JSONB vs bảng quan hệ cho các mục con (học vấn, dự án, kỹ năng), và chính sách RLS cụ thể.
- Thư viện UI/CSS (ví dụ: Tailwind CSS, shadcn/ui) và thư viện quản lý form/validation (ví dụ: React Hook Form + Zod).
- Nhà cung cấp LLM cụ thể (ví dụ: Gemini / OpenAI) và cấu hình rate-limit cho API `/api/ai/rewrite`.
- Chi tiết thiết kế trực quan (màu sắc, font chữ, bố cục cụ thể) của 2 mẫu CV và trang Public Portfolio.
- Quy tắc xử lý slug `username` (ký tự hợp lệ, danh sách từ khóa cấm trùng route hệ thống).
