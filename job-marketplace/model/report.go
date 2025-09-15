package model

import "time"

type Report struct {
	ID             uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	ReporterID     uint      `json:"reporter_id"`
	ReportedUserID uint      `json:"reported_user_id"`
	JobID          *uint     `json:"job_id,omitempty"`
	Reason         string    `json:"reason"`
	Description    string    `json:"description"`
	Status         string    `json:"status" gorm:"default:'pending'"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`

	// Relations
	Reporter     User `gorm:"foreignKey:ReporterID" json:"reporter,omitempty"`
	ReportedUser User `gorm:"foreignKey:ReportedUserID" json:"reported_user,omitempty"`
	Job          *Job `gorm:"foreignKey:JobID;constraint:OnUpdate:CASCADE,OnDelete:SET NULL;" json:"job,omitempty"`
}
