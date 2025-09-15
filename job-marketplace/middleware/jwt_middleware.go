package middleware

import (
	"fmt"
	"job-marketplace/model"
	"job-marketplace/repository"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

// SimpleAuthMiddleware tạo middleware đơn giản để xác thực token cho email-based auth
func SimpleAuthMiddleware(repo *repository.Repositories) gin.HandlerFunc {
	return func(c *gin.Context) {
		fmt.Printf("DEBUG: SimpleAuthMiddleware called for path: %s, method: %s\n", c.Request.URL.Path, c.Request.Method)

		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Missing Authorization header"})
			return
		}

		// Lấy token từ header
		token := strings.TrimPrefix(authHeader, "Bearer ")

		var user model.User

		// Thử tìm user dựa trên firebase_uid trước (vì token thường là firebase_uid)
		result := repo.DB.Where("firebase_uid = ?", token).First(&user)
		if result.Error != nil {
			// Nếu không tìm thấy bằng firebase_uid, thử email
			result = repo.DB.Where("email = ?", token).First(&user)
			if result.Error != nil {
				c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
					"error": "Invalid token",
					"debug": "User not found with token: " + token,
				})
				return
			}
		}

		// Set user info vào context
		c.Set("user_email", user.Email)
		c.Set("user_id", user.ID)
		c.Set("user_name", user.Name) // Add name for debugging

		// Debug log
		fmt.Printf("DEBUG: User found - ID: %d, Email: %s, FirebaseUID: %s\n", user.ID, user.Email, user.FirebaseUID)

		c.Next()
	}
}
