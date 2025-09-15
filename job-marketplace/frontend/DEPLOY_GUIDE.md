# 🚀 Hướng dẫn Deploy lên Vercel

## 📋 Yêu cầu trước khi deploy

1. **Tài khoản Vercel**: Đăng ký tại [vercel.com](https://vercel.com)
2. **Vercel CLI**: Cài đặt Vercel CLI
3. **Backend URL**: URL của backend đã được deploy

## 🔧 Cài đặt Vercel CLI

```bash
npm install -g vercel
```

## 📝 Các bước deploy

### 1. Chuẩn bị Backend URL

Trước khi deploy frontend, bạn cần có backend URL. Có thể deploy backend lên:
- **Railway**: https://railway.app
- **Render**: https://render.com
- **Heroku**: https://heroku.com
- **DigitalOcean App Platform**: https://digitalocean.com

### 2. Cập nhật Backend URL

Sau khi có backend URL, cập nhật file `vercel.json`:

```json
{
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "https://your-backend-url.railway.app/api/$1"
    },
    {
      "src": "/jobs/(.*)",
      "dest": "https://your-backend-url.railway.app/jobs/$1"
    }
    // ... các routes khác
  ]
}
```

### 3. Deploy lên Vercel

#### Cách 1: Sử dụng Vercel CLI

```bash
# Di chuyển vào thư mục frontend
cd job-marketplace/frontend

# Login vào Vercel
vercel login

# Deploy
vercel

# Hoặc deploy production
vercel --prod
```

#### Cách 2: Sử dụng GitHub Integration

1. **Push code lên GitHub**:
```bash
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

2. **Kết nối với Vercel**:
   - Truy cập [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import repository từ GitHub
   - Chọn thư mục `job-marketplace/frontend`
   - Cấu hình build settings:
     - **Framework Preset**: Angular
     - **Build Command**: `npm run vercel-build`
     - **Output Directory**: `dist/frontend`
     - **Install Command**: `npm install`

### 4. Cấu hình Environment Variables

Trong Vercel Dashboard, thêm các environment variables:

```
NODE_ENV=production
BACKEND_URL=https://your-backend-url.railway.app
```

### 5. Cấu hình Custom Domain (Tùy chọn)

1. Vào Vercel Dashboard
2. Chọn project
3. Settings → Domains
4. Thêm custom domain

## 🔄 Deploy Backend (Railway)

### 1. Chuẩn bị Backend

Tạo file `railway.json` trong thư mục `job-marketplace`:

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "go run main.go",
    "healthcheckPath": "/ping",
    "healthcheckTimeout": 100,
    "restartPolicyType": "ON_FAILURE"
  }
}
```

### 2. Deploy lên Railway

1. Truy cập [railway.app](https://railway.app)
2. Tạo project mới
3. Connect với GitHub repository
4. Chọn thư mục `job-marketplace`
5. Cấu hình environment variables:
   ```
   DB_HOST=your-mysql-host
   DB_USER=your-mysql-user
   DB_PASSWORD=your-mysql-password
   DB_NAME=your-mysql-database
   ```

## 🌐 URLs sau khi deploy

- **Frontend**: `https://your-app.vercel.app`
- **Backend**: `https://your-backend.railway.app`
- **Swagger UI**: `https://your-backend.railway.app/swagger/index.html`

## 🔧 Troubleshooting

### Lỗi Build

1. **Kiểm tra Node.js version**: Đảm bảo sử dụng Node.js 18+
2. **Clear cache**: `npm cache clean --force`
3. **Reinstall dependencies**: `rm -rf node_modules && npm install`

### Lỗi CORS

Cập nhật backend để cho phép domain Vercel:

```go
// Trong main.go
corsConfig := cors.DefaultConfig()
corsConfig.AllowOrigins = []string{
    "https://your-app.vercel.app",
    "http://localhost:4200", // Development
}
```

### Lỗi API Calls

1. Kiểm tra backend URL trong `vercel.json`
2. Đảm bảo backend đang chạy
3. Kiểm tra environment variables

## 📞 Hỗ trợ

Nếu gặp vấn đề, kiểm tra:
- Vercel logs trong Dashboard
- Railway logs cho backend
- Browser console cho frontend errors

