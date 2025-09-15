import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { JobService } from '../../services/job.service';

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './job-detail.component.html',
  styleUrls: ['./job-detail.component.scss']
})
export class JobDetailComponent implements OnInit {
  job: any = null;
  currentUser: any = null;
  loading = false;
  error: string | null = null;
  
  // Job acceptance states
  acceptingJob = false;
  jobAccepted = false;
  acceptError: string | null = null;
  
  // Job completion states
  requestingConfirmation = false;
  confirmationRequested = false;
  confirmationError: string | null = null;
  
  // Image modal properties
  showImageModal = false;
  currentImageIndex = 0;

  constructor(
    public route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private jobService: JobService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUserValue();
    this.loadJobDetail();
  }

  loadJobDetail() {
    const jobId = this.route.snapshot.paramMap.get('id');
    console.log('Loading job detail for ID:', jobId);
    
    if (!jobId) {
      this.error = 'Không tìm thấy ID công việc';
      return;
    }

    this.loading = true;
    this.error = null;
    
    // Try to load from API first
    this.jobService.getJobById(parseInt(jobId)).subscribe({
      next: (job) => {
        console.log('Job loaded from API:', job);
        this.job = job;
        this.loading = false;
        
        if (this.job && this.currentUser) {
          this.checkJobAcceptance();
        }
      },
      error: (error) => {
        console.error('API Error, falling back to mock data:', error);
        // Fallback to mock data if API fails
        this.job = this.getMockJobDetail(jobId);
        this.loading = false;
        
        if (!this.job) {
          this.error = `Không tìm thấy công việc với ID: ${jobId}. Vui lòng kiểm tra lại hoặc thử job ID khác (1-23).`;
          return;
        }
        
        if (this.job && this.currentUser) {
          this.checkJobAcceptance();
        }
      }
    });
  }

  loadMockJobDetail(jobId: string) {
    // Fallback to mock data if API fails
    setTimeout(() => {
      this.job = this.getMockJobDetail(jobId);
      this.loading = false;
      
      if (this.job && this.currentUser) {
        this.checkJobAcceptance();
      }
    }, 500);
  }

  checkJobAcceptance() {
    // Reset acceptance state first
    this.jobAccepted = false;
    this.confirmationRequested = false;
    
    // Only check acceptance if user is logged in
    if (!this.currentUser) {
      return;
    }
    
    // Check if job is already accepted by current user
    if (this.job.doer_id && this.currentUser) {
      this.jobAccepted = this.job.doer_id === this.currentUser.ID;
    } else {
      // Fallback to localStorage check - but only for jobs that are actually in progress or completed
      if (this.job.status === 'in_progress' || this.job.status === 'completed') {
        const acceptedJobs = JSON.parse(localStorage.getItem('acceptedJobs') || '[]');
        this.jobAccepted = acceptedJobs.includes(this.job.ID);
      }
    }
    
    // Check if confirmation was already requested
    if (this.jobAccepted && this.job.status === 'completed') {
      this.confirmationRequested = true;
    }
    
    // Additional validation: job with status 'open' cannot be accepted
    if (this.job.status === 'open') {
      this.jobAccepted = false;
    }
    
    // Force update UI after checking
    this.updateJobDisplay();
    
    console.log('Job acceptance check:', {
      jobId: this.job.ID,
      status: this.job.status,
      doer_id: this.job.doer_id,
      currentUserId: this.currentUser?.ID,
      jobAccepted: this.jobAccepted
    });
  }

  updateJobDisplay() {
    // Force Angular to detect changes
    if (this.job) {
      // Create a new reference to trigger change detection
      this.job = { ...this.job };
    }
  }

  acceptJob() {
    if (!this.job || !this.currentUser) {
      this.acceptError = 'Vui lòng đăng nhập để nhận việc';
      return;
    }

    if (this.jobAccepted) {
      this.acceptError = 'Bạn đã nhận công việc này rồi';
      return;
    }

    if (this.job.status !== 'open') {
      this.acceptError = 'Công việc này không còn khả dụng để nhận';
      return;
    }

    // Check if user is trying to accept their own job (optional - remove this check if you want to allow self-acceptance)
    // if (this.job.creator_id === this.currentUser.ID) {
    //   this.acceptError = 'Bạn không thể nhận công việc của chính mình';
    //   return;
    // }

    this.acceptingJob = true;
    this.acceptError = null;

    // Call real API to accept job
    this.jobService.acceptJob(this.job.ID).subscribe({
      next: (response) => {
        console.log('Job accepted successfully:', response);
        
        // Update job data with response
        if (response.job) {
          this.job = response.job;
        }
        
                 // Store accepted job in localStorage for UI state
         const acceptedJobs = JSON.parse(localStorage.getItem('acceptedJobs') || '[]');
         acceptedJobs.push(this.job.ID);
         localStorage.setItem('acceptedJobs', JSON.stringify(acceptedJobs));
         
         // Emit custom event để cập nhật thống kê
         window.dispatchEvent(new CustomEvent('jobAccepted', {
           detail: { jobId: this.job.ID, amount: this.job.amount }
         }));
        
        // Update job status
        this.job.status = 'in_progress';
        this.jobAccepted = true;
        
        // Update job acceptance state
        this.checkJobAcceptance();
        
        // Show success message
        this.showSuccessMessage('Đã nhận việc thành công! Bạn có thể tiếp tục làm việc hoặc quay về dashboard.');
        
        // Don't redirect automatically - let user choose
        // setTimeout(() => {
        //   this.router.navigate(['/dashboard']);
        // }, 2000);
      },
      error: (error) => {
        console.error('Error accepting job:', error);
        
        // Handle specific error cases with better error handling
        let errorMessage = 'Có lỗi xảy ra khi nhận việc';
        
        if (error.error?.error) {
          errorMessage = error.error.error;
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        // Translate common error messages
        if (errorMessage.includes('already accepted')) {
          this.acceptError = 'Công việc này đã được người khác nhận';
        } else if (errorMessage.includes('own job')) {
          this.acceptError = 'Bạn không thể nhận công việc của chính mình';
        } else if (errorMessage.includes('not available')) {
          this.acceptError = 'Công việc này không còn khả dụng';
        } else if (errorMessage.includes('not found')) {
          this.acceptError = 'Không tìm thấy công việc';
        } else if (errorMessage.includes('insufficient balance')) {
          this.acceptError = 'Số dư không đủ để nhận việc';
        } else {
          this.acceptError = errorMessage;
        }
      },
      complete: () => {
        this.acceptingJob = false;
      }
    });
  }

  showSuccessMessage(message: string) {
    // Create and show a success notification
    const notification = document.createElement('div');
    notification.className = 'success-notification';
    notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-icon">✅</span>
        <span class="notification-text">${message}</span>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 3000);
  }

  requestJobConfirmation() {
    if (!this.job || !this.currentUser) {
      this.confirmationError = 'Vui lòng đăng nhập để yêu cầu xác nhận';
      return;
    }

    if (!this.jobAccepted) {
      this.confirmationError = 'Bạn chưa nhận công việc này';
      return;
    }

    if (this.job.status !== 'in_progress') {
      this.confirmationError = 'Công việc chưa hoàn thành để yêu cầu xác nhận';
      return;
    }

    this.requestingConfirmation = true;
    this.confirmationError = null;

    // Simulate API call to request confirmation
    setTimeout(() => {
      console.log('Requesting confirmation for job:', this.job.ID);
      
      // Update job status to completed
      this.job.status = 'completed';
      this.confirmationRequested = true;
      
      // Show success message
      this.showSuccessMessage('Đã yêu cầu xác nhận hoàn thành!');
      
      // Reset loading state
      this.requestingConfirmation = false;
    }, 1500);
  }

  canRequestConfirmation(): boolean {
    return this.job && 
           this.currentUser && 
           this.jobAccepted && 
           this.job.status === 'in_progress';
  }

  shouldShowConfirmationButton(): boolean {
    return this.job && 
           this.currentUser && 
           this.jobAccepted && 
           (this.job.status === 'in_progress' || this.job.status === 'completed');
  }

  // Method to clear localStorage for testing purposes
  clearJobAcceptance() {
    if (confirm('Bạn có muốn xóa trạng thái nhận việc để test không?')) {
      const acceptedJobs = JSON.parse(localStorage.getItem('acceptedJobs') || '[]');
      const filteredJobs = acceptedJobs.filter((id: number) => id !== this.job.ID);
      localStorage.setItem('acceptedJobs', JSON.stringify(filteredJobs));
      
      // Reset component state
      this.jobAccepted = false;
      this.confirmationRequested = false;
      
      console.log('Cleared job acceptance for job ID:', this.job.ID);
      this.showSuccessMessage('Đã xóa trạng thái nhận việc!');
    }
  }

  // Method to check localStorage status
  checkLocalStorageStatus() {
    const acceptedJobs = JSON.parse(localStorage.getItem('acceptedJobs') || '[]');
    console.log('Current localStorage acceptedJobs:', acceptedJobs);
    console.log('Current job ID:', this.job.ID);
    console.log('Is current job in localStorage?', acceptedJobs.includes(this.job.ID));
    
    return acceptedJobs.includes(this.job.ID);
  }

  // Method to manually refresh job status
  refreshJobStatus() {
    console.log('Refreshing job status...');
    this.checkJobAcceptance();
    this.checkLocalStorageStatus();
    
    // Show current status
    const status = this.checkLocalStorageStatus() ? 'Đã nhận việc' : 'Chưa nhận việc';
    this.showSuccessMessage(`Trạng thái hiện tại: ${status}`);
  }

  contactEmployer(): void {
    if (!this.job) return;
    
    // In real app, this would open a chat or contact form
    const message = `Liên hệ với ${this.job.creator_name} về công việc: ${this.job.title}`;
    
    // Show contact modal or redirect to chat
    this.showContactModal(message);
  }

  showContactModal(message: string) {
    // Create a simple contact modal
    const modal = document.createElement('div');
    modal.className = 'contact-modal';
    modal.innerHTML = `
      <div class="contact-modal-content">
        <div class="contact-modal-header">
          <h3>💬 Liên hệ khách hàng</h3>
          <button class="close-btn" onclick="this.parentElement.parentElement.parentElement.remove()">✕</button>
        </div>
        <div class="contact-modal-body">
          <p><strong>Công việc:</strong> ${this.job.title}</p>
          <p><strong>Khách hàng:</strong> ${this.job.creator_name}</p>
          <p><strong>Ngân sách:</strong> $${this.job.amount}</p>
          <div class="contact-options">
            <button class="contact-btn email-btn" onclick="window.open('mailto:${this.job.creator_name}@example.com?subject=Liên hệ về công việc: ${this.job.title}')">
              📧 Gửi Email
            </button>
            <button class="contact-btn chat-btn" onclick="alert('Tính năng chat sẽ được thêm sau')">
              💬 Mở Chat
            </button>
            <button class="contact-btn call-btn" onclick="alert('Tính năng gọi điện sẽ được thêm sau')">
              📞 Gọi điện
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add click outside to close
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.remove();
      }
    });
  }

  getMockJobDetail(jobId: string) {
    const mockJobs = [
      {
        ID: 1,
        title: "Thiết kế Logo và Branding",
        description: "Chúng tôi đang tìm kiếm một designer tài năng để tạo ra bộ nhận diện thương hiệu hoàn chỉnh cho startup công nghệ AI. Dự án này không chỉ bao gồm thiết kế logo mà còn cần xây dựng toàn bộ hệ thống visual identity, từ màu sắc, typography đến guidelines sử dụng. Startup chúng tôi chuyên về AI và machine learning, do đó cần một design approach hiện đại, tech-forward nhưng vẫn dễ tiếp cận với người dùng phổ thông.",
        category: "Design",
        location: "Remote",
        amount: 350,
        status: "open",
        creator_name: "Nguyễn Minh Tuấn - CEO TechVision",
        deadline: "2025-08-20",
        created_date: "2025-07-28",
        project_duration: "2-3 tuần",
        complexity: "Trung cấp",
        client_rating: 4.8,
        budget_type: "Fixed Price",
        applications_count: 12,
        requirements: [
          "Tối thiểu 3 năm kinh nghiệm thiết kế logo và branding",
          "Thành thạo Adobe Creative Suite (Illustrator, Photoshop, InDesign)",
          "Có portfolio mạnh về tech branding, startup identity",
          "Hiểu rõ về design trends trong lĩnh vực công nghệ",
          "Khả năng research và phân tích đối thủ cạnh tranh",
          "Communication skills tốt, làm việc remote hiệu quả",
          "Có kinh nghiệm làm việc với startup hoặc tech company"
        ],
        deliverables: [
          "Logo chính (primary logo) với nhiều variations",
          "Logo horizontal, vertical, và icon version",
          "Color palette và typography system",
          "Business card, letterhead, envelope design",
          "Brand guideline document đầy đủ (20+ pages)",
          "Social media assets (profile pictures, covers)",
          "Email signature template",
          "PowerPoint template cơ bản",
          "Source files đầy đủ (AI, EPS, SVG, PNG, JPG)",
          "License và usage rights documentation"
        ],
        skills_required: ["Adobe Illustrator", "Photoshop", "Brand Strategy", "Typography", "Color Theory"],
        project_highlights: [
          "Được làm việc với startup AI tiềm năng",
          "Cơ hội tham gia vào dự án từ giai đoạn đầu",
          "Portfolio case study chất lượng cao",
          "Môi trường startup năng động và sáng tạo"
        ],
        additional_info: {
          payment_schedule: "50% khi bắt đầu, 50% khi hoàn thành",
          revision_rounds: "3 lần chỉnh sửa miễn phí",
          communication_method: "Slack, Zoom meetings, Email",
          time_zone: "GMT+7 (Việt Nam)",
          preferred_experience: "Startup branding, Tech industry"
        }
      },
      {
        ID: 2,
        title: "Phát triển Website E-commerce",
        description: "Chúng tôi cần xây dựng một nền tảng e-commerce hoàn chỉnh để bán các sản phẩm handmade và nghệ thuật. Website cần có khả năng xử lý hàng nghìn sản phẩm, tích hợp đa dạng phương thức thanh toán, và hệ thống quản lý inventory thông minh. Đây là dự án dài hạn với potential để scale up thành marketplace lớn. Chúng tôi đang tìm kiếm một full-stack developer có kinh nghiệm về e-commerce để become tech lead của dự án này.",
        category: "Development",
        location: "Ho Chi Minh City (có thể remote)",
        amount: 1500,
        status: "open",
        creator_name: "Trần Thị Mai - Founder ArtMarket",
        deadline: "2025-09-15",
        created_date: "2025-07-25",
        project_duration: "6-8 tuần",
        complexity: "Nâng cao",
        client_rating: 4.9,
        budget_type: "Fixed Price",
        applications_count: 8,
        requirements: [
          "5+ năm kinh nghiệm full-stack development",
          "Expert level với ReactJS/NextJS và NodeJS/ExpressJS",
          "Có kinh nghiệm xây dựng e-commerce platform từ đầu",
          "Thành thạo payment gateway integration (Stripe, PayPal, VNPay)",
          "Database design và optimization (MySQL, PostgreSQL)",
          "RESTful API design và GraphQL",
          "Responsive design và mobile-first approach",
          "DevOps knowledge (Docker, AWS/GCP deployment)",
          "Security best practices cho e-commerce",
          "Performance optimization và caching strategies"
        ],
        deliverables: [
          "Complete e-commerce website với responsive design",
          "Admin dashboard với analytics và reporting",
          "Vendor/seller portal cho multi-vendor support",
          "Payment gateway integration (multiple methods)",
          "Advanced inventory management system",
          "Order management và shipping integration",
          "Customer review và rating system",
          "Email notification system",
          "SEO optimization và sitemap",
          "Complete source code với documentation",
          "Deployment guide và maintenance manual",
          "Basic training session cho admin team"
        ],
        skills_required: ["ReactJS", "NodeJS", "MySQL", "Payment Integration", "AWS", "Docker"],
        project_highlights: [
          "High-impact project với potential scaling",
          "Work với experienced founding team",
          "Equity/profit sharing discussions available",
          "Tham gia vào product strategy và tech decisions",
          "Cơ hội become long-term tech partner"
        ],
        additional_info: {
          payment_schedule: "30% upfront, 40% milestone, 30% completion",
          revision_rounds: "Unlimited revisions trong scope",
          communication_method: "Daily standups, Slack, Jira",
          time_zone: "GMT+7, flexible hours",
          preferred_experience: "E-commerce, Marketplace platforms"
        }
      },
      {
        ID: 3,
        title: "Viết Content Blog SEO",
        description: "Chúng tôi đang tìm kiếm một content writer chuyên nghiệp để tạo ra 20 bài blog chất lượng cao về technology trends và digital transformation. Mỗi bài viết cần từ 1500-2000 từ, được research kỹ lưỡng với data và insights mới nhất. Content này sẽ được sử dụng cho website công ty consulting hàng đầu về digital transformation, target audience là C-level executives và decision makers. Yêu cầu writer có background về technology và hiểu rõ về SEO best practices.",
        category: "Writing",
        location: "Remote",
        amount: 600,
        status: "open",
        creator_name: "Lê Văn Hùng - Marketing Director",
        deadline: "2025-08-30",
        created_date: "2025-07-26",
        project_duration: "4-5 tuần",
        complexity: "Trung cấp",
        client_rating: 4.7,
        budget_type: "Fixed Price",
        applications_count: 15,
        requirements: [
          "4+ năm kinh nghiệm content writing, đặc biệt về technology",
          "Proven track record về SEO content và organic traffic growth",
          "Hiểu rõ về digital transformation, AI, cloud computing",
          "Advanced research skills và ability to analyze technical data",
          "Experience viết cho B2B audience, đặc biệt C-level",
          "Thành thạo SEO tools (Ahrefs, SEMrush, Google Analytics)",
          "Native-level Vietnamese và business English",
          "Portfolio với case studies về traffic growth"
        ],
        deliverables: [
          "20 bài blog posts (1500-2000 từ mỗi bài)",
          "Keyword research report cho từng bài viết",
          "SEO optimization checklist và implementation",
          "Meta descriptions và title tags tối ưu",
          "Internal linking strategy document",
          "Content calendar với publishing schedule",
          "Social media snippets cho content promotion",
          "Email newsletter adaptations",
          "Performance tracking setup với Google Analytics",
          "Content style guide cho future content",
          "Competitor analysis report",
          "Content audit và recommendations"
        ],
        skills_required: ["SEO Writing", "Content Strategy", "Technology Research", "Analytics", "B2B Marketing"],
        project_highlights: [
          "High-visibility content cho industry leaders",
          "Tham gia vào content strategy của top consulting firm",
          "Byline opportunities và personal branding",
          "Access to exclusive industry insights và data",
          "Potential cho long-term content partnership"
        ],
        additional_info: {
          payment_schedule: "25% per 5 articles completed",
          revision_rounds: "2 rounds of revisions per article",
          communication_method: "Weekly check-ins, Google Docs collaboration",
          time_zone: "Flexible, prefer GMT+7 overlap",
          preferred_experience: "B2B content, Technology writing"
        }
      },
      {
        ID: 4,
        title: "Video Marketing Campaign",
        description: "Chúng tôi cần sản xuất một series 5 video marketing chuyên nghiệp để launch sản phẩm fintech mới. Mỗi video dài 45-90 giây, target different customer segments và channels (social media, website, email marketing). Video cần có storytelling mạnh, visually appealing, và clear call-to-action. Đây là campaign lớn với budget marketing substantial, video sẽ được promoted across all digital channels. Cần video producer có experience về fintech/financial services marketing.",
        category: "Video",
        location: "Hanoi (có thể remote cho post-production)",
        amount: 800,
        status: "open",
        creator_name: "Phạm Thị Linh - CMO FinanceNext",
        deadline: "2025-09-01",
        created_date: "2025-07-27",
        project_duration: "3-4 tuần",
        complexity: "Nâng cao",
        client_rating: 4.6,
        budget_type: "Fixed Price",
        applications_count: 6,
        requirements: [
          "5+ năm kinh nghiệm video production và marketing",
          "Portfolio mạnh về commercial/advertising videos",
          "Expert level Adobe Premiere Pro, After Effects, DaVinci Resolve",
          "Kinh nghiệm làm việc với fintech hoặc financial services",
          "Understanding về marketing funnels và customer psychology",
          "Có team hoặc network cho filming (nếu cần)",
          "Motion graphics và animation skills",
          "Color grading và audio post-production skills",
          "Project management và ability to meet tight deadlines"
        ],
        deliverables: [
          "5 video marketing hoàn chỉnh (45-90s mỗi video)",
          "Storyboard và script cho từng video",
          "Multiple format exports (16:9, 9:16, 1:1 cho social)",
          "Custom thumbnails và preview images",
          "Behind-the-scenes footage và bloopers",
          "Motion graphics templates cho future use",
          "Sound design và background music licensing",
          "Video optimization cho different platforms",
          "Usage rights documentation và licensing",
          "Raw footage và project files handover",
          "Video performance tracking setup",
          "Basic video advertising strategy recommendations"
        ],
        skills_required: ["Video Production", "After Effects", "Premiere Pro", "Motion Graphics", "Marketing Psychology"],
        project_highlights: [
          "High-budget campaign với significant reach",
          "Collaborate với top-tier fintech startup",
          "Videos sẽ được featured trong major marketing campaign",
          "Award-winning creative team environment",
          "Potential cho ongoing video marketing partnerships"
        ],
        additional_info: {
          payment_schedule: "40% pre-production, 40% filming, 20% delivery",
          revision_rounds: "3 rounds of revisions included",
          communication_method: "In-person meetings, Slack, Frame.io reviews",
          time_zone: "GMT+7, business hours preferred",
          preferred_experience: "Fintech marketing, Commercial production"
        }
      },
      {
        ID: 5,
        title: "Digital Marketing Strategy",
        description: "Chúng tôi đang tìm kiếm một digital marketing strategist để xây dựng và execute comprehensive marketing plan cho SaaS product mới. Scope bao gồm market research, competitor analysis, multi-channel marketing strategy, và hands-on campaign management. Budget marketing available là $50k/month, cần người có kinh nghiệm scale SaaS từ 0 to $1M ARR. Đây là strategic role với high impact on company growth và potential equity discussion.",
        category: "Marketing",
        location: "Remote",
        amount: 1200,
        status: "open",
        creator_name: "Ngô Minh Đức - Co-founder SaaSViet",
        deadline: "2025-09-10",
        created_date: "2025-07-24",
        project_duration: "8-10 tuần (với potential extension)",
        complexity: "Chuyên gia",
        client_rating: 4.9,
        budget_type: "Fixed + Performance Bonus",
        applications_count: 4,
        requirements: [
          "7+ năm kinh nghiệm digital marketing, focus on SaaS",
          "Proven track record scaling SaaS products to $1M+ ARR",
          "Expert level Google Ads, Facebook Ads, LinkedIn Ads",
          "Advanced analytics và data-driven decision making",
          "Experience với marketing automation (HubSpot, Marketo)",
          "Content marketing strategy và execution",
          "SEO/SEM expertise với enterprise-level campaigns",
          "A/B testing và conversion optimization expertise",
          "Team leadership và vendor management experience",
          "Strong understanding of SaaS metrics (CAC, LTV, churn)"
        ],
        deliverables: [
          "Comprehensive digital marketing strategy document",
          "Detailed competitor analysis và market positioning",
          "Multi-channel campaign setup và optimization",
          "Marketing automation workflows và lead nurturing",
          "Content marketing calendar và asset creation plan",
          "Paid advertising campaigns across all major platforms",
          "SEO strategy và technical implementation roadmap",
          "Analytics dashboard setup với custom reporting",
          "Marketing budget allocation và ROI projections",
          "Team hiring recommendations và org structure",
          "Weekly performance reports với actionable insights",
          "Growth hacking experiments và innovation pipeline"
        ],
        skills_required: ["Google Ads", "Facebook Ads", "Marketing Automation", "Analytics", "SaaS Growth"],
        project_highlights: [
          "Strategic role với high company impact",
          "Work directly với founding team",
          "Equity/performance bonus opportunities",
          "Access to substantial marketing budget",
          "Potential cho long-term CMO or advisor role"
        ],
        additional_info: {
          payment_schedule: "Monthly milestones + performance bonuses",
          revision_rounds: "Continuous optimization và iteration",
          communication_method: "Weekly strategy calls, Slack, analytics dashboards",
          time_zone: "Flexible, prefer some GMT+7 overlap",
          preferred_experience: "SaaS marketing, B2B growth"
        }
      },
      {
        ID: 6,
        title: "Mobile App Development",
        description: "Chúng tôi cần develop một mobile app cho healthcare platform, serving both patients và healthcare providers. App cần có real-time features (chat, video call), secure data handling (HIPAA compliance), và integration với existing backend systems. Target là launch MVP trong 3 tháng và scale to 100k+ users. Đây là critical project cho company expansion into mobile space, cần senior mobile developer có experience về healthcare apps.",
        category: "Development",
        location: "Remote",
        amount: 2000,
        status: "open",
        creator_name: "Dr. Nguyễn Thị Hương - CTO HealthTech Pro",
        deadline: "2025-10-01",
        created_date: "2025-07-23",
        project_duration: "10-12 tuần",
        complexity: "Chuyên gia",
        client_rating: 4.8,
        budget_type: "Fixed + Equity Options",
        applications_count: 3,
        requirements: [
          "8+ năm mobile app development (iOS + Android)",
          "Expert level Flutter/React Native + native development",
          "Healthcare app experience với compliance requirements",
          "Real-time communication features (WebRTC, Socket.io)",
          "Security best practices và data encryption",
          "API integration và microservices architecture",
          "App store optimization và publishing process",
          "Performance optimization cho apps với large user base",
          "CI/CD pipeline setup cho mobile deployment",
          "Leadership experience managing mobile development team"
        ],
        deliverables: [
          "Cross-platform mobile app (iOS + Android)",
          "Complete source code với comprehensive documentation",
          "API integration với existing healthcare backend",
          "Real-time chat và video calling functionality",
          "Secure authentication và data handling",
          "Push notification system implementation",
          "Offline mode và data synchronization",
          "App store ready builds với metadata",
          "Security audit report và compliance documentation",
          "Performance testing results và optimization",
          "User manual và admin training materials",
          "Maintenance guide và future development roadmap"
        ],
        skills_required: ["Flutter", "React Native", "iOS Native", "Android Native", "Healthcare Compliance"],
        project_highlights: [
          "Impact millions of healthcare interactions",
          "Work với experienced medical professionals",
          "Cutting-edge healthtech với AI integration",
          "Potential equity participation trong growing startup",
          "Long-term technical leadership opportunities"
        ],
        additional_info: {
          payment_schedule: "25% per major milestone completion",
          revision_rounds: "Agile development với continuous feedback",
          communication_method: "Daily standups, Sprint reviews, Jira",
          time_zone: "GMT+7 core hours, flexible schedule",
          preferred_experience: "Healthcare apps, HIPAA compliance"
        }
      },
      {
        ID: 7,
        title: "Data Analysis & Visualization",
        description: "Chúng tôi có database khổng lồ (5+ TB) về customer behavior và sales data cần được analyzed để drive strategic business decisions. Cần build comprehensive analytics dashboard, identify key trends, và create predictive models for revenue forecasting. Data covers 3 năm operations với 500k+ customers. Đây là high-impact project sẽ shape company strategy cho 3 năm tới, cần senior data scientist có experience về business intelligence.",
        category: "Data",
        location: "Remote",
        amount: 900,
        status: "open",
        creator_name: "Võ Thành Long - VP of Analytics",
        deadline: "2025-08-25",
        created_date: "2025-07-26",
        project_duration: "4-6 tuần",
        complexity: "Chuyên gia",
        client_rating: 4.7,
        budget_type: "Fixed + Performance Incentives",
        applications_count: 7,
        requirements: [
          "6+ năm data science và business intelligence experience",
          "Expert level SQL, Python/R, và statistical analysis",
          "Advanced Power BI/Tableau với custom visualizations",
          "Machine learning và predictive modeling expertise",
          "Big data tools experience (Spark, Hadoop, cloud platforms)",
          "Business acumen và ability to translate data to insights",
          "Data storytelling và executive presentation skills",
          "ETL pipeline design và data warehouse architecture",
          "Experience với e-commerce/retail data analysis"
        ],
        deliverables: [
          "Interactive Power BI dashboard với real-time updates",
          "Comprehensive data analysis report (50+ pages)",
          "Customer segmentation analysis với actionable insights",
          "Revenue forecasting models với accuracy metrics",
          "Market trend analysis và competitive positioning",
          "Automated reporting system với scheduled updates",
          "Data quality assessment và improvement recommendations",
          "Predictive analytics models cho customer lifetime value",
          "Executive summary với strategic recommendations",
          "Training sessions cho internal team (3 sessions)",
          "Data governance framework và best practices guide",
          "Documentation cho model maintenance và updates"
        ],
        skills_required: ["Python", "SQL", "Power BI", "Machine Learning", "Statistical Analysis"],
        project_highlights: [
          "Work với enterprise-scale dataset",
          "Direct impact on multi-million dollar decisions",
          "Collaborate với C-suite executives",
          "Cutting-edge analytics với AI/ML integration",
          "Build foundation cho company's data-driven culture"
        ],
        additional_info: {
          payment_schedule: "40% data access, 40% analysis, 20% delivery",
          revision_rounds: "Iterative development với stakeholder feedback",
          communication_method: "Bi-weekly presentations, Slack, Jupyter notebooks",
          time_zone: "GMT+7 business hours preferred",
          preferred_experience: "E-commerce analytics, Customer behavior analysis"
        }
      },
      {
        ID: 11,
        title: "Thiết kế Website Responsive",
        description: "Chúng tôi cần thiết kế và phát triển một website responsive hiện đại cho công ty bất động sản. Website cần có giao diện đẹp, tối ưu cho mobile, và tích hợp các tính năng như tìm kiếm bất động sản, đăng tin, và liên hệ. Đây là dự án quan trọng để nâng cao hình ảnh công ty và thu hút khách hàng tiềm năng.",
        category: "Design",
        location: "Ho Chi Minh City",
        amount: 800,
        status: "open",
        creator_name: "Lê Thị Anh - Marketing Manager RealEstate Pro",
        deadline: "2025-09-30",
        created_date: "2025-07-29",
        project_duration: "3-4 tuần",
        complexity: "Trung cấp",
        client_rating: 4.5,
        budget_type: "Fixed Price",
        applications_count: 5,
        requirements: [
          "3+ năm kinh nghiệm thiết kế website responsive",
          "Thành thạo HTML5, CSS3, JavaScript, và Bootstrap",
          "Có kinh nghiệm thiết kế cho lĩnh vực bất động sản",
          "Hiểu rõ về UX/UI design principles",
          "Khả năng tối ưu website cho mobile devices",
          "Experience với CMS như WordPress hoặc tương tự",
          "Portfolio mạnh về website design"
        ],
        deliverables: [
          "Website responsive hoàn chỉnh với 8-10 trang",
          "Mobile-first design approach",
          "Tính năng tìm kiếm bất động sản",
          "Form đăng tin và liên hệ",
          "Admin dashboard cơ bản",
          "SEO optimization",
          "Source code và documentation",
          "Training session cho admin"
        ],
        skills_required: ["HTML5", "CSS3", "JavaScript", "Bootstrap", "Responsive Design", "WordPress"],
        project_highlights: [
          "Work với công ty bất động sản uy tín",
          "Cơ hội thiết kế website có tác động lớn",
          "Portfolio case study chất lượng",
          "Potential cho long-term partnership"
        ],
        additional_info: {
          payment_schedule: "30% upfront, 40% design approval, 30% completion",
          revision_rounds: "3 lần chỉnh sửa miễn phí",
          communication_method: "Email, Zoom meetings, Slack",
          time_zone: "GMT+7 (Việt Nam)",
          preferred_experience: "Real estate websites, Responsive design"
        }
      },
      {
        ID: 13,
        title: "Test Job Fix",
        description: "Test Description After Fix - Đây là một công việc test để kiểm tra tính năng hiển thị chi tiết. Công việc này bao gồm việc phát triển một ứng dụng web với các tính năng cơ bản như đăng nhập, đăng ký, quản lý dữ liệu và báo cáo. Chúng tôi cần một developer có kinh nghiệm về frontend và backend để hoàn thành dự án này trong thời gian ngắn.",
        category: "Development",
        location: "Hanoi",
        amount: 200,
        status: "open",
        creator_name: "Test User - Developer",
        deadline: "2025-12-31",
        created_date: "2025-07-30",
        project_duration: "2-3 tuần",
        complexity: "Cơ bản",
        client_rating: 4.2,
        budget_type: "Fixed Price",
        applications_count: 3,
        requirements: [
          "2+ năm kinh nghiệm phát triển web",
          "Thành thạo HTML, CSS, JavaScript",
          "Có kinh nghiệm với React hoặc Angular",
          "Hiểu biết về backend development",
          "Khả năng làm việc độc lập",
          "Communication skills tốt",
          "Có portfolio về web development"
        ],
        deliverables: [
          "Ứng dụng web hoàn chỉnh với responsive design",
          "Hệ thống đăng nhập/đăng ký",
          "Dashboard quản lý dữ liệu",
          "Hệ thống báo cáo cơ bản",
          "Source code và documentation",
          "Testing và deployment guide"
        ],
        skills_required: ["HTML", "CSS", "JavaScript", "React", "Node.js", "Database"],
        project_highlights: [
          "Dự án thực tế với timeline rõ ràng",
          "Cơ hội học hỏi và phát triển kỹ năng",
          "Môi trường làm việc chuyên nghiệp",
          "Potential cho future projects"
        ],
        additional_info: {
          payment_schedule: "50% khi bắt đầu, 50% khi hoàn thành",
          revision_rounds: "2 lần chỉnh sửa miễn phí",
          communication_method: "Email, Slack, Video call",
          time_zone: "GMT+7 (Việt Nam)",
          preferred_experience: "Web development, Full-stack"
        }
      },
      {
        ID: 8,
        title: "Thiết kế UI/UX Mobile App",
        description: "Chúng tôi cần thiết kế giao diện người dùng cho ứng dụng mobile về fitness và health tracking. App cần có design hiện đại, intuitive và engaging để thu hút người dùng. Cần designer có kinh nghiệm về mobile app design và hiểu rõ về user experience.",
        category: "Design",
        location: "Remote",
        amount: 450,
        status: "open",
        creator_name: "Phạm Văn Nam - Product Manager FitTech",
        deadline: "2025-09-15",
        created_date: "2025-07-29",
        project_duration: "3-4 tuần",
        complexity: "Trung cấp",
        client_rating: 4.6,
        budget_type: "Fixed Price",
        applications_count: 8,
        requirements: [
          "3+ năm kinh nghiệm UI/UX design cho mobile apps",
          "Thành thạo Figma, Sketch, hoặc Adobe XD",
          "Có kinh nghiệm thiết kế cho fitness/health apps",
          "Hiểu rõ về mobile design patterns và guidelines",
          "Khả năng tạo wireframes và prototypes",
          "Portfolio mạnh về mobile app design"
        ],
        deliverables: [
          "Complete UI/UX design cho mobile app",
          "Wireframes và user flow diagrams",
          "High-fidelity mockups cho tất cả screens",
          "Interactive prototype",
          "Design system và component library",
          "User testing recommendations"
        ],
        skills_required: ["Figma", "UI/UX Design", "Mobile Design", "Prototyping", "User Research"],
        project_highlights: [
          "Work với startup fitness tiềm năng",
          "Cơ hội thiết kế app có tác động lớn",
          "Portfolio case study chất lượng",
          "Potential cho long-term partnership"
        ],
        additional_info: {
          payment_schedule: "30% upfront, 40% design approval, 30% completion",
          revision_rounds: "3 lần chỉnh sửa miễn phí",
          communication_method: "Figma, Slack, Video calls",
          time_zone: "GMT+7 (Việt Nam)",
          preferred_experience: "Mobile app design, Fitness apps"
        }
      },
      {
        ID: 9,
        title: "Content Writing cho Website",
        description: "Chúng tôi cần viết nội dung cho website công ty về dịch vụ tư vấn tài chính. Cần 15 trang nội dung bao gồm trang chủ, giới thiệu, dịch vụ, và blog posts. Nội dung cần professional, SEO-friendly và thu hút khách hàng tiềm năng.",
        category: "Writing",
        location: "Remote",
        amount: 300,
        status: "open",
        creator_name: "Lê Thị Bình - Marketing Director FinancePro",
        deadline: "2025-08-25",
        created_date: "2025-07-28",
        project_duration: "2-3 tuần",
        complexity: "Cơ bản",
        client_rating: 4.4,
        budget_type: "Fixed Price",
        applications_count: 10,
        requirements: [
          "2+ năm kinh nghiệm content writing",
          "Hiểu biết về tài chính và đầu tư",
          "Thành thạo SEO writing",
          "Có kinh nghiệm viết cho B2B audience",
          "Native Vietnamese writing skills",
          "Portfolio về business content"
        ],
        deliverables: [
          "15 trang nội dung website",
          "SEO-optimized content",
          "Meta descriptions và title tags",
          "Blog posts (5 bài)",
          "Content calendar",
          "Keyword research report"
        ],
        skills_required: ["Content Writing", "SEO", "Business Writing", "Finance Knowledge", "Vietnamese"],
        project_highlights: [
          "Work với công ty tài chính uy tín",
          "Cơ hội viết content có tác động lớn",
          "Portfolio case study chất lượng",
          "Potential cho ongoing content partnership"
        ],
        additional_info: {
          payment_schedule: "50% khi bắt đầu, 50% khi hoàn thành",
          revision_rounds: "2 lần chỉnh sửa miễn phí",
          communication_method: "Google Docs, Email, Slack",
          time_zone: "GMT+7 (Việt Nam)",
          preferred_experience: "Business writing, Finance content"
        }
      },
      {
        ID: 10,
        title: "Video Editing cho YouTube Channel",
        description: "Chúng tôi cần editor để edit video cho YouTube channel về công nghệ và startup. Mỗi tuần cần edit 2-3 video, mỗi video dài 10-15 phút. Cần editor có kinh nghiệm về tech content và hiểu rõ về YouTube algorithm.",
        category: "Video",
        location: "Remote",
        amount: 400,
        status: "open",
        creator_name: "Nguyễn Hoàng Minh - Content Creator TechTalks",
        deadline: "2025-09-30",
        created_date: "2025-07-27",
        project_duration: "Ongoing (3 tháng)",
        complexity: "Trung cấp",
        client_rating: 4.7,
        budget_type: "Monthly Contract",
        applications_count: 6,
        requirements: [
          "3+ năm kinh nghiệm video editing",
          "Thành thạo Adobe Premiere Pro, After Effects",
          "Có kinh nghiệm edit tech/startup content",
          "Hiểu rõ về YouTube best practices",
          "Khả năng tạo thumbnails và graphics",
          "Portfolio về YouTube content"
        ],
        deliverables: [
          "2-3 edited videos per week",
          "Custom thumbnails cho mỗi video",
          "Video optimization cho YouTube",
          "Basic motion graphics",
          "Color grading và audio enhancement",
          "Video descriptions và tags"
        ],
        skills_required: ["Premiere Pro", "After Effects", "YouTube Optimization", "Motion Graphics", "Color Grading"],
        project_highlights: [
          "Work với content creator nổi tiếng",
          "Cơ hội học hỏi về YouTube algorithm",
          "Portfolio case study chất lượng",
          "Potential cho long-term partnership"
        ],
        additional_info: {
          payment_schedule: "Monthly payment",
          revision_rounds: "2 rounds per video",
          communication_method: "Slack, Frame.io, Video calls",
          time_zone: "GMT+7 (Việt Nam)",
          preferred_experience: "YouTube editing, Tech content"
        }
      },
      {
        ID: 12,
        title: "Social Media Marketing Campaign",
        description: "Chúng tôi cần chạy campaign marketing trên social media cho sản phẩm mới. Campaign kéo dài 1 tháng, target audience là giới trẻ 18-35 tuổi. Cần marketer có kinh nghiệm về Facebook Ads, Instagram Ads và content creation.",
        category: "Marketing",
        location: "Remote",
        amount: 600,
        status: "open",
        creator_name: "Trần Thị Hoa - Brand Manager YouthBrand",
        deadline: "2025-09-20",
        created_date: "2025-07-26",
        project_duration: "4 tuần",
        complexity: "Trung cấp",
        client_rating: 4.5,
        budget_type: "Fixed + Performance Bonus",
        applications_count: 7,
        requirements: [
          "4+ năm kinh nghiệm social media marketing",
          "Thành thạo Facebook Ads, Instagram Ads",
          "Có kinh nghiệm target audience trẻ",
          "Content creation skills",
          "Analytics và reporting experience",
          "Portfolio về successful campaigns"
        ],
        deliverables: [
          "Complete social media campaign strategy",
          "Ad creatives và copywriting",
          "Campaign setup và optimization",
          "Daily monitoring và reporting",
          "Content calendar",
          "Performance analysis report"
        ],
        skills_required: ["Facebook Ads", "Instagram Ads", "Content Creation", "Analytics", "Youth Marketing"],
        project_highlights: [
          "Work với brand targeting youth market",
          "Cơ hội học hỏi về latest trends",
          "Portfolio case study chất lượng",
          "Performance bonus opportunities"
        ],
        additional_info: {
          payment_schedule: "50% upfront, 50% completion + bonus",
          revision_rounds: "Continuous optimization",
          communication_method: "Slack, Zoom, Analytics dashboard",
          time_zone: "GMT+7 (Việt Nam)",
          preferred_experience: "Youth marketing, Social media campaigns"
        }
      },
      {
        ID: 14,
        title: "Database Design và Optimization",
        description: "Chúng tôi cần thiết kế và tối ưu hóa database cho hệ thống quản lý khách hàng. Database hiện tại có vấn đề về performance và cần được restructure. Cần DBA có kinh nghiệm về MySQL/PostgreSQL và performance tuning.",
        category: "Development",
        location: "Remote",
        amount: 700,
        status: "open",
        creator_name: "Vũ Đình Quang - CTO DataSys",
        deadline: "2025-09-10",
        created_date: "2025-07-25",
        project_duration: "3-4 tuần",
        complexity: "Nâng cao",
        client_rating: 4.8,
        budget_type: "Fixed Price",
        applications_count: 4,
        requirements: [
          "5+ năm kinh nghiệm database administration",
          "Expert level MySQL/PostgreSQL",
          "Database design và optimization skills",
          "Performance tuning experience",
          "Data migration experience",
          "Security best practices knowledge"
        ],
        deliverables: [
          "Database design documentation",
          "Optimized database schema",
          "Performance tuning recommendations",
          "Migration scripts",
          "Security audit report",
          "Monitoring setup"
        ],
        skills_required: ["MySQL", "PostgreSQL", "Database Design", "Performance Tuning", "Data Migration"],
        project_highlights: [
          "Work với hệ thống enterprise-level",
          "Cơ hội optimize performance lớn",
          "Portfolio case study chất lượng",
          "Potential cho ongoing DBA services"
        ],
        additional_info: {
          payment_schedule: "30% upfront, 40% design, 30% completion",
          revision_rounds: "2 rounds of optimization",
          communication_method: "Slack, Jira, Video calls",
          time_zone: "GMT+7 (Việt Nam)",
          preferred_experience: "Enterprise databases, Performance optimization"
        }
      },
      {
        ID: 15,
        title: "CTV Java Core",
        description: "Yêu cầu 4 năm kinh nghiệm lập trình Java",
        category: "Development",
        location: "Hồ Chí Minh",
        amount: 1004,
        status: "in_progress",
        creator_name: "Complete User 123",
        deadline: "2025-09-30",
        created_date: "2025-08-15",
        project_duration: "4-6 tuần",
        complexity: "Trung cấp",
        client_rating: 4.5,
        budget_type: "Fixed Price",
        applications_count: 3,
        requirements: ["4+ năm kinh nghiệm Java", "Spring Framework", "MySQL", "RESTful API"],
        deliverables: ["Java application", "API documentation", "Testing"],
        skills_required: ["Java", "Spring", "MySQL", "REST API"],
        project_highlights: ["Dự án dài hạn", "Môi trường chuyên nghiệp"],
        additional_info: {
          payment_schedule: "Theo milestone",
          revision_rounds: "2 lần",
          communication_method: "Slack, Email",
          time_zone: "GMT+7",
          preferred_experience: "Java development"
        }
      },
      {
        ID: 16,
        title: "Cty ABC cần 10 bạn intern .NET Core",
        description: "Yêu cầu biết OOP và ham học hỏi nhanh nhẹ làm một lợi thế",
        category: "Data",
        location: "Hà Nội",
        amount: 12000,
        status: "in_progress",
        creator_name: "Admin User",
        deadline: "2025-10-15",
        created_date: "2025-08-10",
        project_duration: "3-4 tháng",
        complexity: "Cơ bản",
        client_rating: 4.8,
        budget_type: "Fixed Price",
        applications_count: 15,
        requirements: ["Hiểu OOP", "Ham học hỏi", "Nhanh nhẹ", "Có kinh nghiệm .NET"],
        deliverables: ["Training program", "Project work", "Mentorship"],
        skills_required: [".NET Core", "C#", "OOP", "SQL Server"],
        project_highlights: ["Cơ hội học hỏi", "Mentorship", "Real project experience"],
        additional_info: {
          payment_schedule: "Hàng tháng",
          revision_rounds: "Không giới hạn",
          communication_method: "Teams, Email",
          time_zone: "GMT+7",
          preferred_experience: "Internship, .NET"
        }
      },
      {
        ID: 17,
        title: "Tuyển CTV lập trình",
        description: "Yêu thích công nghệ",
        category: "Data",
        location: "Thái nguyên",
        amount: 1001,
        status: "open",
        creator_name: "Complete User 123",
        deadline: "2025-09-20",
        created_date: "2025-08-05",
        project_duration: "2-3 tuần",
        complexity: "Cơ bản",
        client_rating: 4.3,
        budget_type: "Fixed Price",
        applications_count: 5,
        requirements: ["Yêu thích công nghệ", "Có kinh nghiệm lập trình", "Chăm chỉ"],
        deliverables: ["Code project", "Documentation"],
        skills_required: ["Programming", "Problem Solving", "Communication"],
        project_highlights: ["Remote work", "Flexible schedule"],
        additional_info: {
          payment_schedule: "Khi hoàn thành",
          revision_rounds: "1 lần",
          communication_method: "Email, Phone",
          time_zone: "GMT+7",
          preferred_experience: "General programming"
        }
      },
      {
        ID: 18,
        title: "Test Job 17",
        description: "This is a test job for ID 17",
        category: "IT",
        location: "Hanoi",
        amount: 0,
        status: "open",
        creator_name: "Admin User",
        deadline: "2025-09-25",
        created_date: "2025-08-01",
        project_duration: "1 tuần",
        complexity: "Cơ bản",
        client_rating: 4.0,
        budget_type: "Fixed Price",
        applications_count: 2,
        requirements: ["Testing skills", "Attention to detail"],
        deliverables: ["Test report", "Bug fixes"],
        skills_required: ["Testing", "QA", "Documentation"],
        project_highlights: ["Test project", "Learning opportunity"],
        additional_info: {
          payment_schedule: "Upon completion",
          revision_rounds: "1 lần",
          communication_method: "Email",
          time_zone: "GMT+7",
          preferred_experience: "Testing"
        }
      },
      {
        ID: 19,
        title: "Test Job New",
        description: "This is a new test job",
        category: "IT",
        location: "Hanoi",
        amount: 0,
        status: "open",
        creator_name: "Admin User",
        deadline: "2025-09-30",
        created_date: "2025-08-02",
        project_duration: "1-2 tuần",
        complexity: "Cơ bản",
        client_rating: 4.2,
        budget_type: "Fixed Price",
        applications_count: 1,
        requirements: ["Basic skills", "Reliability"],
        deliverables: ["Project deliverable"],
        skills_required: ["General", "Communication"],
        project_highlights: ["New project", "Simple scope"],
        additional_info: {
          payment_schedule: "Upon completion",
          revision_rounds: "1 lần",
          communication_method: "Email",
          time_zone: "GMT+7",
          preferred_experience: "General"
        }
      },
      {
        ID: 20,
        title: "Job Test 1",
        description: "Test job 1",
        category: "IT",
        location: "Hanoi",
        amount: 0,
        status: "open",
        creator_name: "Admin User",
        deadline: "2025-10-01",
        created_date: "2025-08-03",
        project_duration: "1 tuần",
        complexity: "Cơ bản",
        client_rating: 4.1,
        budget_type: "Fixed Price",
        applications_count: 0,
        requirements: ["Test requirements"],
        deliverables: ["Test deliverable"],
        skills_required: ["Testing"],
        project_highlights: ["Test project"],
        additional_info: {
          payment_schedule: "Upon completion",
          revision_rounds: "1 lần",
          communication_method: "Email",
          time_zone: "GMT+7",
          preferred_experience: "Testing"
        }
      },
      {
        ID: 21,
        title: "Tuyển nhân viên bán hàng",
        description: "Nhanh nhẹn làm lợi thế",
        category: "Data",
        location: "Hồ Chí Minh",
        amount: 1500,
        status: "open",
        creator_name: "Admin User",
        deadline: "2025-10-10",
        created_date: "2025-08-04",
        project_duration: "Dài hạn",
        complexity: "Cơ bản",
        client_rating: 4.6,
        budget_type: "Fixed Price",
        applications_count: 8,
        requirements: ["Nhanh nhẹn", "Kỹ năng giao tiếp", "Kinh nghiệm bán hàng"],
        deliverables: ["Sales targets", "Customer service"],
        skills_required: ["Sales", "Communication", "Customer Service"],
        project_highlights: ["Long-term opportunity", "Sales commission"],
        additional_info: {
          payment_schedule: "Hàng tháng + commission",
          revision_rounds: "Training period",
          communication_method: "Phone, Email",
          time_zone: "GMT+7",
          preferred_experience: "Sales"
        }
      },
      {
        ID: 22,
        title: "Intern ship",
        description: "Chăm chỉ nhanh nhẹ",
        category: "Design",
        location: "Hồ Chí Minh",
        amount: 1002,
        status: "open",
        creator_name: "Admin User",
        deadline: "2025-10-15",
        created_date: "2025-08-05",
        project_duration: "2-3 tháng",
        complexity: "Cơ bản",
        client_rating: 4.4,
        budget_type: "Fixed Price",
        applications_count: 12,
        requirements: ["Chăm chỉ", "Nhanh nhẹ", "Ham học hỏi", "Design skills"],
        deliverables: ["Design projects", "Portfolio work"],
        skills_required: ["Design", "Creativity", "Learning"],
        project_highlights: ["Internship opportunity", "Portfolio building"],
        additional_info: {
          payment_schedule: "Hàng tháng",
          revision_rounds: "Mentorship",
          communication_method: "Teams, Email",
          time_zone: "GMT+7",
          preferred_experience: "Design internship"
        }
      },
      {
        ID: 23,
        title: "Thiết kế Website Landing Page",
        description: "Chúng tôi cần thiết kế một landing page chuyên nghiệp cho sản phẩm mới. Landing page cần có giao diện hiện đại, responsive và tối ưu cho conversion. Cần designer có kinh nghiệm về UI/UX và conversion optimization.",
        category: "Design",
        location: "Remote",
        amount: 450,
        status: "open",
        creator_name: "Lê Thị Minh - Marketing Manager TechStart",
        deadline: "2025-09-25",
        created_date: "2025-08-01",
        project_duration: "2-3 tuần",
        complexity: "Trung cấp",
        client_rating: 4.7,
        budget_type: "Fixed Price",
        applications_count: 6,
        requirements: [
          "3+ năm kinh nghiệm thiết kế landing page",
          "Thành thạo Figma, Adobe XD",
          "Có kinh nghiệm về conversion optimization",
          "Responsive design skills",
          "UI/UX best practices knowledge",
          "Portfolio về high-converting landing pages"
        ],
        deliverables: [
          "Complete landing page design (desktop + mobile)",
          "Interactive prototype",
          "Design system và style guide",
          "Conversion optimization recommendations",
          "Source files (Figma, Adobe XD)",
          "Implementation guidelines"
        ],
        skills_required: ["Figma", "Adobe XD", "UI/UX Design", "Conversion Optimization", "Responsive Design"],
        project_highlights: [
          "Work với startup công nghệ tiềm năng",
          "Cơ hội học hỏi về conversion optimization",
          "Portfolio case study chất lượng",
          "Potential cho ongoing design partnership"
        ],
        additional_info: {
          payment_schedule: "50% upfront, 50% completion",
          revision_rounds: "3 rounds of revisions",
          communication_method: "Slack, Figma comments, Video calls",
          time_zone: "GMT+7 (Việt Nam)",
          preferred_experience: "Landing page design, Conversion optimization"
        }
      },
      {
        ID: 24,
        title: "Test Job Completed - Rating Test",
        description: "Đây là công việc test để kiểm tra tính năng đánh giá. Công việc này đã hoàn thành và có thể được đánh giá.",
        category: "Development",
        location: "Remote",
        amount: 500,
        status: "completed",
        creator_name: "Test User - Admin",
        deadline: "2025-08-30",
        created_date: "2025-08-01",
        project_duration: "1 tuần",
        complexity: "Cơ bản",
        client_rating: 4.5,
        budget_type: "Fixed Price",
        applications_count: 1,
        requirements: [
          "Test requirements",
          "Basic skills"
        ],
        deliverables: [
          "Test deliverable",
          "Documentation"
        ],
        skills_required: ["Testing", "Documentation"],
        project_highlights: [
          "Test project",
          "Rating functionality test"
        ],
        additional_info: {
          payment_schedule: "Upon completion",
          revision_rounds: "1 lần",
          communication_method: "Email",
          time_zone: "GMT+7",
          preferred_experience: "Testing"
        }
      }
    ];

    return mockJobs.find(job => job.ID.toString() === jobId) || null;
  }

  goBackToHome() {
    this.router.navigate(['/dashboard']);
  }

  goToRatings() {
    if (!this.job) return;
    
    // Store job info in sessionStorage for pre-filling the rating form
    sessionStorage.setItem('selectedJobForRating', JSON.stringify(this.job));
    this.router.navigate(['/ratings']);
  }

  getJobImage(category: string): string {
    const imageMap: { [key: string]: string } = {
      'Design': 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600&h=300&fit=crop',
      'Development': 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=300&fit=crop',
      'Writing': 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=600&h=300&fit=crop',
      'Video': 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=600&h=300&fit=crop',
      'Marketing': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&h=300&fit=crop',
      'Data': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=300&fit=crop'
    };
    
    return imageMap[category] || 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=600&h=300&fit=crop';
  }

  getVietnameseCategory(category: string): string {
    switch (category) {
      case 'Design': return 'Thiết kế';
      case 'Development': return 'Lập trình';
      case 'Writing': return 'Viết lách';
      case 'Video': return 'Video & Multimedia';
      case 'Marketing': return 'Marketing';
      case 'Data': return 'Phân tích dữ liệu';
      default: return 'Khác';
    }
  }

  getCategoryIcon(category: string): string {
    switch (category) {
      case 'Design': return '🎨';
      case 'Development': return '💻';
      case 'Writing': return '✍️';
      case 'Video': return '🎬';
      case 'Marketing': return '📈';
      case 'Data': return '📊';
      default: return '💼';
    }
  }

  getFormattedDate(): string {
    const date = new Date();
    return date.toLocaleDateString('vi-VN');
  }

  getEstimatedTime(): string {
    if (!this.job) return 'Chưa xác định';
    const amount = this.job.amount;
    if (amount < 500) return '1-2 tuần';
    if (amount < 1000) return '2-4 tuần';
    if (amount < 1500) return '1-2 tháng';
    return '2-3 tháng';
  }

  getProjectType(): string {
    if (!this.job) return 'Cơ bản';
    const amount = this.job.amount;
    if (amount < 500) return 'nhỏ';
    if (amount < 1000) return 'vừa';
    return 'lớn';
  }

  getDifficultyLevel(): string {
    if (!this.job) return 'Cơ bản';
    const category = this.job.category;
    const amount = this.job.amount;
    
    if (category === 'Development' && amount > 1000) return 'Nâng cao';
    if (category === 'Design' && amount > 500) return 'Trung cấp';
    if (amount > 1200) return 'Nâng cao';
    if (amount > 600) return 'Trung cấp';
    return 'Cơ bản';
  }

  getTeamSize(): string {
    if (!this.job) return '1 người';
    const amount = this.job.amount;
    if (amount > 1500) return 'Team 2-3 người';
    if (amount > 800) return '1-2 người';
    return '1 người';
  }

  getSkillTags(): string[] {
    if (!this.job) return [];
    
    switch (this.job.category) {
      case 'Design':
        return ['Adobe Creative Suite', 'UI/UX', 'Branding', 'Typography'];
      case 'Development':
        return ['JavaScript', 'React/Angular', 'Node.js', 'Database'];
      case 'Writing':
        return ['SEO', 'Content Strategy', 'Research', 'Copywriting'];
      case 'Video':
        return ['Video Editing', 'Motion Graphics', 'Adobe Premiere', 'After Effects'];
      case 'Marketing':
        return ['Digital Marketing', 'Google Ads', 'Facebook Ads', 'Analytics'];
      case 'Data':
        return ['SQL', 'Power BI', 'Data Analysis', 'Statistics'];
      default:
        return ['Microsoft Office', 'Communication', 'Time Management'];
    }
  }

  getPaymentMethod(): string {
    return 'Thanh toán qua hệ thống';
  }

  getTimeframe(): string {
    return this.getEstimatedTime();
  }

  getContractType(): string {
    if (!this.job) return 'Freelance';
    return this.job.amount > 1000 ? 'Dự án dài hạn' : 'Freelance';
  }

  getCommunicationMethod(): string {
    return 'Chat, Email, Video call';
  }

  getRevisionCount(): string {
    return '2-3 lần chỉnh sửa miễn phí';
  }

  getRequiredRating(): string {
    return '4.0⭐ trở lên';
  }

  editJob(): void {
    if (!this.job) return;
    alert(`Chỉnh sửa công việc: ${this.job.title}`);
    // In real app: navigate to edit form
  }

  getJobId(): string {
    return this.route.snapshot.paramMap.get('id') || 'unknown';
  }

  // Image modal methods
  openImageModal(index: number): void {
    this.currentImageIndex = index;
    this.showImageModal = true;
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }

  closeImageModal(): void {
    this.showImageModal = false;
    this.currentImageIndex = 0;
    document.body.style.overflow = 'auto'; // Restore scrolling
  }

  previousImage(): void {
    if (this.currentImageIndex > 0) {
      this.currentImageIndex--;
    }
  }

  nextImage(): void {
    if (this.job?.images && this.currentImageIndex < this.job.images.length - 1) {
      this.currentImageIndex++;
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'open': return 'status-open';
      case 'in_progress': return 'status-progress';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-default';
    }
  }

  getVietnameseStatus(status: string): string {
    switch (status) {
      case 'open': return 'Đang mở';
      case 'in_progress': return 'Đang thực hiện';
      case 'completed': return 'Hoàn thành';
      case 'cancelled': return 'Đã hủy';
      default: return status;
    }
  }
}
