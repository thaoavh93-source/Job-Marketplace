# 🚀 Job Marketplace - Hướng dẫn Deploy

## 🎯 BƯỚC 1: DEPLOY BACKEND LÊN RAILWAY

### 1.1. Tạo tài khoản Railway
1. Truy cập https://railway.app
2. Đăng nhập bằng GitHub
3. Xác thực tài khoản

### 1.2. Tạo Database
1. Click "New Project"
2. Chọn "Provision PostgreSQL" 
3. Đợi PostgreSQL khởi tạo xong
4. Copy DATABASE_URL từ Variables tab

### 1.3. Deploy Backend
1. Click "New Project" → "Deploy from GitHub repo"
2. Chọn repository này
3. Chọn root directory: `job-marketplace`
4. Railway sẽ tự động build và deploy

### 1.4. Cấu hình Environment Variables
Trong Railway Dashboard, thêm các biến môi trường:

```
PORT=9090
GIN_MODE=release
DATABASE_URL=postgresql://username:password@host:port/database
CORS_ORIGIN=https://your-frontend-domain.vercel.app
JWT_SECRET=your-super-secret-jwt-key-here
```

### 1.5. Lấy Backend URL
- Sau khi deploy xong, copy URL backend (vd: https://your-app.railway.app)

---

## 🎯 BƯỚC 2: DEPLOY FRONTEND LÊN VERCEL

### 2.1. Cập nhật Backend URL
1. Mở file `frontend/vercel.json`
2. Thay thế `https://your-railway-app.railway.app` bằng URL backend thực tế

### 2.2. Deploy lên Vercel
1. Truy cập https://vercel.com
2. Đăng nhập bằng GitHub
3. Click "New Project"
4. Import repository này
5. Cấu hình project:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Angular
   - **Build Command**: `npm run vercel-build`
   - **Output Directory**: `dist/frontend`
   - **Install Command**: `npm install`

### 2.3. Environment Variables cho Frontend
```
NODE_ENV=production
BACKEND_URL=https://your-app.railway.app
```

---

## 🎯 BƯỚC 3: CẤU HÌNH CORS

Sau khi có Frontend URL, cập nhật CORS trong Railway:

1. Vào Railway Dashboard
2. Chọn backend service
3. Variables tab
4. Cập nhật `CORS_ORIGIN=https://your-frontend.vercel.app`

---

## 🎯 BƯỚC 4: KIỂM TRA DEPLOYMENT

### 4.1. Test Backend
```bash
curl https://your-app.railway.app/api/ping
# Kết quả: {"message":"pong"}
```

### 4.2. Test Frontend
- Truy cập https://your-frontend.vercel.app
- Thử đăng nhập với tài khoản demo:
  - Email: admin@jobmarket.com
  - Password: password123

### 4.3. Test API Connection
- Đăng nhập và kiểm tra dashboard
- Tạo job mới
- Kiểm tra các chức năng cơ bản

---

## 🔧 TROUBLESHOOTING

### Lỗi Backend
1. **Build failed**: Kiểm tra Go version và dependencies
2. **Database connection**: Kiểm tra DATABASE_URL
3. **Port issues**: Đảm bảo PORT=9090

### Lỗi Frontend  
1. **Build failed**: Kiểm tra Node.js version (18+)
2. **API calls failed**: Kiểm tra backend URL trong vercel.json
3. **CORS errors**: Cập nhật CORS_ORIGIN trong backend

### Lỗi Database
1. **Connection timeout**: Kiểm tra DATABASE_URL format
2. **Migration failed**: Kiểm tra database permissions
3. **Demo data**: Backend sẽ tự tạo demo users và jobs

---

## 📱 KẾT QUẢ CUỐI CÙNG

Sau khi deploy thành công:

- **Frontend**: https://your-frontend.vercel.app
- **Backend API**: https://your-backend.railway.app
- **Swagger Docs**: https://your-backend.railway.app/swagger/index.html

### Demo Accounts:
- **Admin**: admin@jobmarket.com / password123
- **User**: complete123@example.com / password123
- **User**: testcomplete789@example.com / password123
- **User**: worker999@example.com / password123

---

## 🎉 HOÀN THÀNH!

Hệ thống Job Marketplace đã được deploy thành công lên cloud với:
- ✅ Backend Go trên Railway
- ✅ Frontend Angular trên Vercel  
- ✅ PostgreSQL Database trên Railway
- ✅ HTTPS/SSL tự động
- ✅ CI/CD tự động khi push code

Happy coding! 🚀
