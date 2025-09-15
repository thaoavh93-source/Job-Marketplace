package api

import (
	"job-marketplace/usecase"

	"github.com/gin-gonic/gin"
)

// SetupRoutes đăng ký các route không cần authentication
func SetupRoutes(r *gin.Engine, uc *usecase.Usecases) {
	// Root endpoint
	r.GET("/", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"message": "🚀 Job Marketplace API Server",
			"status":  "running",
			"version": "1.0",
			"endpoints": gin.H{
				"api_docs": "/swagger/index.html",
				"health":   "/api/ping",
				"auth":     "/api/auth/*",
				"jobs":     "/api/jobs/*",
			},
		})
	})

	api := r.Group("/api")

	// Health check
	api.GET("/ping", func(c *gin.Context) {
		c.JSON(200, gin.H{"message": "pong", "status": "healthy"})
	})

	// Authentication routes (không cần middleware)
	auth := api.Group("/auth")
	{
		auth.POST("/login", uc.Login)
		auth.POST("/email-login", uc.EmailLogin)
		auth.POST("/register", uc.Register)
		auth.POST("/email-register", uc.EmailRegister)
		auth.POST("/forgot-password", uc.ForgotPassword)
		auth.POST("/reset-password", uc.ResetPassword)
		auth.POST("/google", uc.GoogleAuth)
	}

	// Development routes (để test)
	dev := api.Group("/dev")
	{
		dev.POST("/create-sample-user", uc.CreateSampleUser)
		dev.POST("/add-balance", uc.AddBalance)
		dev.POST("/create-demo-data", uc.CreateDemoData)
		dev.GET("/test", func(c *gin.Context) {
			c.JSON(200, gin.H{"message": "API working fine"})
		})
	}
}
