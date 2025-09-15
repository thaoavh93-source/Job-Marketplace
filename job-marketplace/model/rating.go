package model

import (
	"time"

	"gorm.io/gorm"
)

// Rating represents a rating given by one user to another for a completed job
type Rating struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	JobID     uint           `json:"job_id" gorm:"not null"`
	RaterID   uint           `json:"rater_id" gorm:"not null"` // User who gives the rating
	RatedID   uint           `json:"rated_id" gorm:"not null"` // User who receives the rating
	Rating    int            `json:"rating" gorm:"not null"`   // Rating from 1-5
	Comment   string         `json:"comment" gorm:"type:text"` // Optional comment
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"deleted_at" gorm:"index"`

	// Relations
	Job   Job  `json:"job" gorm:"foreignKey:JobID"`
	Rater User `json:"rater" gorm:"foreignKey:RaterID"`
	Rated User `json:"rated" gorm:"foreignKey:RatedID"`
}
