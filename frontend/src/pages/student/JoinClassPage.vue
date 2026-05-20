<template>
  <div class="student-page">
    <aside class="sidebar">
      <div class="sidebar-logo">
        <img src="/logo.png" alt="Ryse Logo" class="logo-img" />
        <span class="logo-text">Ryse Academy</span>
      </div>
      <nav class="sidebar-nav">
        <div class="nav-main">
          <router-link to="/student/class-selection" class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M9.02 2.84L3.63 7.04C2.73 7.74 2 9.23 2 10.36V17.77C2 20.09 3.89 21.99 6.21 21.99H17.79C20.11 21.99 22 20.09 22 17.78V10.5C22 9.29 21.19 7.74 20.2 7.05L14.02 2.72C12.62 1.74 10.37 1.79 9.02 2.84Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 17.99V14.99" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Home</span>
          </router-link>
          <router-link to="/student/classes" class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M20.59 22C20.59 18.13 16.74 15 12 15C7.26 15 3.41 18.13 3.41 22" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Classes</span>
          </router-link>
          <router-link to="/student/grades" class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 15L8.5 17L9.5 13L6.5 10.5L10.5 10L12 6.5L13.5 10L17.5 10.5L14.5 13L15.5 17L12 15Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" stroke-width="1.5"/>
            </svg>
            <span>Grades</span>
          </router-link>
          <router-link to="/student/homework" class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M22 10V15C22 20 20 22 15 22H9C4 22 2 20 2 15V9C2 4 4 2 9 2H14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M22 10H18C15 10 14 9 14 6V2L22 10Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M7 13H13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M7 17H11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Homework</span>
          </router-link>
        </div>
        <div class="nav-bottom">
          <router-link to="/student/join-class" class="nav-item active">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76716 9.23858 12 12 12Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M3.41 22C3.41 18.13 7.26 15 12 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M18.5 15V21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M21.5 18H15.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Join class</span>
          </router-link>
          <router-link to="/student/settings" class="nav-item">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M2 12.88V11.12C2 10.08 2.85 9.22 3.9 9.22C5.71 9.22 6.45 7.94 5.54 6.37C5.02 5.47 5.33 4.3 6.24 3.78L7.97 2.79C8.76 2.32 9.78 2.6 10.25 3.39L10.36 3.58C11.26 5.15 12.74 5.15 13.65 3.58L13.76 3.39C14.23 2.6 15.25 2.32 16.04 2.79L17.77 3.78C18.68 4.3 18.99 5.47 18.47 6.37C17.56 7.94 18.3 9.22 20.11 9.22C21.15 9.22 22.01 10.07 22.01 11.12V12.88C22.01 13.92 21.16 14.78 20.11 14.78C18.3 14.78 17.56 16.06 18.47 17.63C18.99 18.54 18.68 19.7 17.77 20.22L16.04 21.21C15.25 21.68 14.23 21.4 13.76 20.61L13.65 20.42C12.75 18.85 11.27 18.85 10.36 20.42L10.25 20.61C9.78 21.4 8.76 21.68 7.97 21.21L6.24 20.22C5.33 19.7 5.02 18.53 5.54 17.63C6.45 16.06 5.71 14.78 3.9 14.78C2.85 14.78 2 13.92 2 12.88Z" stroke="currentColor" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Settings</span>
          </router-link>
          <button class="nav-item logout-btn" @click="handleLogout">
            <svg class="nav-icon" viewBox="0 0 24 24" fill="none">
              <path d="M8.9 7.56C9.21 3.96 11.06 2.49 15.11 2.49H15.24C19.71 2.49 21.5 4.28 21.5 8.75V15.27C21.5 19.74 19.71 21.53 15.24 21.53H15.11C11.09 21.53 9.24 20.08 8.91 16.54" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M15 12H3.62" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M5.85 8.65L2.5 12L5.85 15.35" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Log out</span>
          </button>
        </div>
      </nav>
      <div class="active-indicator join-class-indicator"></div>
    </aside>

    <div class="main-content">
      <!-- Page Title -->
      <h1 class="main-title">Add Classes</h1>

      <!-- Glass Card -->
      <div class="glass-card">
        <!-- Card Title -->
        <h2 class="card-title">Select your class</h2>

        <!-- Loading State -->
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Loading available classes...</p>
        </div>

        <!-- No Classes State -->
        <div v-else-if="availableClasses.length === 0" class="empty-state">
          <p>No classes available at the moment. Please check back later.</p>
        </div>

        <!-- Classes Content -->
        <template v-else>
          <!-- Subject Filter Tabs -->
          <div class="subject-tabs">
            <!-- All Classes Tab -->
            <button
              class="subject-tab"
              :class="{ active: selectedSubject === 'all' }"
              @click="selectSubject('all')"
            >
              <!-- Grid Icon for All -->
              <svg class="tab-icon" viewBox="0 0 22 22" fill="none">
                <rect x="3" y="3" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/>
                <rect x="13" y="3" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/>
                <rect x="3" y="13" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/>
                <rect x="13" y="13" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.5"/>
              </svg>
              <span>All</span>
            </button>
            <!-- Dynamic Subject Tabs -->
            <button
              v-for="subject in availableSubjects"
              :key="subject.id"
              class="subject-tab"
              :class="{ active: selectedSubject === subject.id }"
              @click="selectSubject(subject.id)"
            >
              <!-- Physics Icon - Atom -->
              <svg v-if="subject.id === 'physics'" class="tab-icon" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="11" r="2" fill="currentColor"/>
                <ellipse cx="11" cy="11" rx="9" ry="4" stroke="currentColor" stroke-width="1.5"/>
                <ellipse cx="11" cy="11" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" transform="rotate(60 11 11)"/>
                <ellipse cx="11" cy="11" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" transform="rotate(120 11 11)"/>
              </svg>
              <!-- Chemistry Icon - Flask -->
              <svg v-else-if="subject.id === 'chemistry'" class="tab-icon" viewBox="0 0 22 22" fill="none">
                <path d="M8 2h6v6l4 10a2 2 0 01-2 2H6a2 2 0 01-2-2l4-10V2z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M8 2h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <path d="M6 14h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <!-- Math Icon - Plus/Minus -->
              <svg v-else-if="subject.id === 'math' || subject.id === 'mathematics'" class="tab-icon" viewBox="0 0 22 22" fill="none">
                <path d="M11 4v14M4 11h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <path d="M4 17h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <!-- Biology Icon - Leaf -->
              <svg v-else-if="subject.id === 'biology'" class="tab-icon" viewBox="0 0 22 22" fill="none">
                <path d="M6 20c0-8 6-14 14-14-2 8-6 14-14 14z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M6 20c4-4 6-8 8-14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <!-- English Icon - Book -->
              <svg v-else-if="subject.id === 'english'" class="tab-icon" viewBox="0 0 22 22" fill="none">
                <path d="M4 4h5a3 3 0 013 3v11a2 2 0 00-2-2H4V4z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M18 4h-5a3 3 0 00-3 3v11a2 2 0 012-2h6V4z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <!-- History Icon - Clock -->
              <svg v-else-if="subject.id === 'history'" class="tab-icon" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="11" r="9" stroke="currentColor" stroke-width="1.5"/>
                <path d="M11 6v5l3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <!-- Default Icon - Circle -->
              <svg v-else class="tab-icon" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="11" r="9" stroke="currentColor" stroke-width="1.5"/>
                <circle cx="11" cy="11" r="4" stroke="currentColor" stroke-width="1.5"/>
              </svg>
              <span>{{ subject.name }}</span>
            </button>
          </div>

          <!-- Class Selection Cards with Custom Scrollbar -->
          <div class="class-cards-wrapper">
        <div class="class-cards-container" ref="classCardsRef">
          <div
            v-for="course in filteredCourses"
            :key="course.id"
            class="class-card"
            :class="{
              'selected': selectedCourseId === course.id,
              'full': isCourseFull(course),
              'enrolled': course.enrollmentStatus === 'active',
              'pending': course.enrollmentStatus === 'pending'
            }"
            @click="selectCourse(course.id)"
          >
            <div class="class-image-wrapper">
              <div class="class-placeholder-image">
                {{ getSubjectInitial(course.subjectName) }}
              </div>
              <!-- Trial badge if enrolled and in trial -->
              <div v-if="course.enrollmentStatus === 'active' && course.isTrialActive" class="trial-badge">
                Trial {{ 2 - (course.trialLessonsRemaining || 0) }}/2
              </div>
            </div>
            <div class="class-info">
              <p class="class-schedule">
                {{ formatDayOfWeek(course.dayOfWeek) }} - {{ course.subjectName }} - {{ course.startTime }}
              </p>
              <p class="class-term" v-if="course.termName">{{ course.termName }}</p>
              <div class="class-description">
                <p>Course Description:</p>
                <p>{{ course.description || 'This course covers essential topics with expert instruction' }}</p>
              </div>
              <div class="class-price" v-if="course.pricePerLesson">
                <span>${{ course.pricePerLesson }}/lesson</span>
              </div>
            </div>
            <div class="class-spots">
              <p v-if="isCourseFull(course)" class="full-text">Class Full</p>
              <p v-else-if="course.enrollmentStatus === 'active'" class="enrolled-text">Enrolled</p>
              <p v-else-if="course.enrollmentStatus === 'pending'" class="pending-text">Pending Approval</p>
              <p v-else class="spots-text">
                Spots available: {{ course.maxCapacity - course.enrollmentCount }}
              </p>
            </div>
          </div>
        </div>
        </div>

          <!-- Continue Button -->
          <button
            type="button"
            class="btn-continue"
            :disabled="selectedClassId === null || isSelectedClassFull || processing"
            @click="handleContinue"
          >
            {{ processing ? 'Processing...' : isSelectedClassFull ? 'Class Full' : 'Continue' }}
          </button>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { authApi } from '@/api/auth'
import { studentApi, type AvailableClass } from '@/api/student'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const selectedClassId = ref<string | null>(null)
const selectedSubject = ref<string>('all')
const classCardsRef = ref<HTMLElement | null>(null)
const scrollPosition = ref(0)
const scrollHeight = ref(0)
const clientHeight = ref(0)
const availableClasses = ref<AvailableClass[]>([])
const loading = ref(true)
const processing = ref(false)
const selectedCourseId = ref<string | null>(null)

// Generate available subjects from classes
const availableSubjects = computed(() => {
  const uniqueSubjects = [...new Set(availableClasses.value.map(c => c.subjectName.toLowerCase()))]
  return uniqueSubjects.map(subject => ({
    id: subject,
    name: subject.charAt(0).toUpperCase() + subject.slice(1)
  }))
})

// FIXED: filteredCourses computed property
const filteredCourses = computed(() => {
  let courses = availableClasses.value

  // Filter by subject - search within the subject field
  if (selectedSubject.value !== 'all') {
    courses = courses.filter(c =>
      c.subjectName.toLowerCase() === selectedSubject.value.toLowerCase()
    )
  }

  return courses
})

const isSelectedClassFull = computed(() => {
  if (!selectedClassId.value) return false
  const selectedClass = availableClasses.value.find(c => c.id === selectedClassId.value)
  return selectedClass ? isCourseFull(selectedClass) : false
})

const scrollThumbStyle = computed(() => {
  if (scrollHeight.value <= clientHeight.value) {
    return { display: 'none' }
  }
  const thumbHeight = Math.max(50, (clientHeight.value / scrollHeight.value) * 100)
  const thumbTop = (scrollPosition.value / (scrollHeight.value - clientHeight.value)) * (100 - thumbHeight)
  return {
    height: `${thumbHeight}%`,
    top: `${thumbTop}%`
  }
})

onMounted(async () => {
  await loadClasses()

  if (classCardsRef.value) {
    classCardsRef.value.addEventListener('scroll', handleScroll)
    handleScroll()
  }
})

onUnmounted(() => {
  if (classCardsRef.value) {
    classCardsRef.value.removeEventListener('scroll', handleScroll)
  }
})

const loadClasses = async () => {
  loading.value = true
  try {
    const data = await studentApi.getAvailableClasses()
    availableClasses.value = data || []
  } catch (error) {
    console.error('Error loading classes:', error)
    availableClasses.value = []
  } finally {
    loading.value = false
  }
}

const selectSubject = (subjectId: string) => {
  selectedSubject.value = subjectId
  selectedClassId.value = null
  selectedCourseId.value = null
}

// FIXED: selectCourse function (was selectClass)
const selectCourse = (courseId: string) => {
  const course = availableClasses.value.find(c => c.id === courseId)
  if (course && !isCourseFull(course)) {
    selectedClassId.value = courseId
    selectedCourseId.value = courseId
  }
}

const resetFilters = () => {
  selectedSubject.value = 'all'
  selectedClassId.value = null
  selectedCourseId.value = null
}

const handleScroll = () => {
  if (classCardsRef.value) {
    scrollPosition.value = classCardsRef.value.scrollTop
    scrollHeight.value = classCardsRef.value.scrollHeight
    clientHeight.value = classCardsRef.value.clientHeight
  }
}

// FIXED: isCourseFull function (was isClassFull)
const isCourseFull = (course: AvailableClass) => {
  return course.enrollmentCount >= course.maxCapacity
}

const getSubjectInitial = (subject: string) => {
  // Get first letter of the subject
  return subject.charAt(0).toUpperCase()
}

const formatDayOfWeek = (day: string) => {
  const days: Record<string, string> = {
    monday: 'Monday',
    tuesday: 'Tuesday',
    wednesday: 'Wednesday',
    thursday: 'Thursday',
    friday: 'Friday',
    saturday: 'Saturday',
    sunday: 'Sunday',
  }
  return days[day.toLowerCase()] || day
}

const handleContinue = async () => {
  if (!selectedClassId.value || isSelectedClassFull.value || processing.value) {
    return
  }

  const selectedCourse = availableClasses.value.find(c => c.id === selectedClassId.value)

  const currentUser = authApi.getCurrentUser()

  if (currentUser) {
    // User is logged in - request enrollment
    processing.value = true
    try {
      await studentApi.requestEnrollment(selectedClassId.value)
      // Redirect to pending enrollment page or enrolled classes
      router.push({
        name: 'student-classes',
        query: { enrolled: 'true' }
      })
    } catch (error: any) {
      const errorMsg = error.response?.data?.error || 'Failed to request enrollment'
      alert(errorMsg)
      console.error('Enrollment error:', error)
    } finally {
      processing.value = false
    }
  } else {
    // User not logged in - go to signup with selected class
    router.push({
      name: 'signup',
      query: { courseId: selectedClassId.value }
    })
  }
}

const handleLogout = () => {
  authApi.logout()
  router.push('/login')
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&family=Inter:wght@400;600;700;800&display=swap');

.student-page {
  display: flex;
  min-height: 100vh;
  background: rgba(131, 50, 46, 0.05);
  font-family: 'Poppins', sans-serif;
}

.sidebar {
  width: 280px;
  background: rgba(131, 50, 46, 0.75);
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  z-index: 100;
  display: flex;
  flex-direction: column;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 25px 46px;
}

.logo-img {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.logo-text {
  font-size: 16px;
  font-weight: 700;
  color: white;
}

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-top: 20px;
}

.nav-main, .nav-bottom {
  display: flex;
  flex-direction: column;
}

.nav-bottom {
  padding-bottom: 20px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 16px;
  margin-left: 46px;
  color: white;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s ease;
  border: none;
  background: none;
  width: calc(100% - 62px);
  text-align: left;
}

.nav-item:hover {
  opacity: 0.8;
}

.nav-item.active {
  opacity: 1;
}

.nav-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.logout-btn {
  color: rgba(255, 255, 255, 0.7);
}

.logout-btn:hover {
  color: white;
}

.active-indicator {
  position: absolute;
  left: 0;
  width: 4px;
  height: 40px;
  background: #727272;
  border-radius: 0 16px 16px 0;
}

.join-class-indicator {
  bottom: 164px;
  top: auto;
}

.main-content {
  flex: 1;
  margin-left: 280px;
  padding: 67px 32px 32px 64px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.main-title {
  font-family: 'Poppins', sans-serif;
  font-weight: 700;
  font-size: 28px;
  color: #000;
  letter-spacing: -1.4px;
  margin: 0 0 24px 0;
  line-height: 1.5;
  width: 100%;
  max-width: 1046px;
  box-sizing: border-box;
  padding-left: 38px;
}

/* ============================================
   GLASS CARD
   ============================================ */
.glass-card {
  width: 100%;
  max-width: 1046px;
  background: rgba(255, 255, 255, 0.3);
  backdrop-filter: blur(10.672px);
  border-radius: 24px;
  padding: 32px 48px 40px;
  display: flex;
  flex-direction: column;
  min-height: 716px;
}

/* Card Title */
.card-title {
  font-family: 'Inter', sans-serif;
  font-weight: 800;
  font-size: 24px;
  color: #727272;
  margin: 0 0 20px 0;
  line-height: 1;
}

/* Loading & Empty States */
.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 400px;
  gap: 16px;
  text-align: center;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid rgba(131, 50, 46, 0.2);
  border-top-color: #83322e;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p,
.empty-state p {
  font-size: 16px;
  color: #555;
}

/* ============================================
   SUBJECT TABS
   ============================================ */
.subject-tabs {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.subject-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 20px;
  background: linear-gradient(135deg, #83322e 0%, #a94442 100%);
  border: none;
  border-radius: 15px;
  cursor: pointer;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 15px;
  color: white;
  transition: all 0.2s ease;
  opacity: 0.7;
  height: 30px;
}

.subject-tab:hover {
  opacity: 0.85;
}

.subject-tab.active {
  opacity: 1;
}

.tab-icon {
  width: 22px;
  height: 22px;
}

/* ============================================
   CLASS CARDS WRAPPER (with scrollbar)
   ============================================ */
.class-cards-wrapper {
  display: flex;
  gap: 8px;
  flex: 1;
  min-height: 0;
  margin-bottom: 16px;
  position: relative;
}

.class-cards-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  padding-right: 16px;
  max-height: 502px;
  /* Hide native scrollbar */
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.class-cards-container::-webkit-scrollbar {
  display: none;
}

/* Custom Scrollbar */
.scrollbar-track {
  width: 18px;
  background: rgba(255, 255, 255, 0.7);
  position: relative;
  flex-shrink: 0;
  border-radius: 0;
}

.scrollbar-thumb {
  position: absolute;
  width: 13px;
  left: 50%;
  transform: translateX(-50%);
  background: #c4736e;
  border-radius: 20px;
  min-height: 183px;
  transition: top 0.1s ease;
}

/* ============================================
   CLASS CARDS
   ============================================ */
.class-card {
  display: flex;
  align-items: center;
  gap: 18px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 25px;
  padding: 13px 20px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-height: 125px;
  flex-shrink: 0;
}

.class-card:first-child {
  background: white;
  opacity: 1;
}

.class-card:hover {
  background: rgba(255, 255, 255, 0.85);
}

.class-card.selected {
  background: white;
}

.class-card.full {
  opacity: 0.6;
  cursor: not-allowed;
}

.class-card.full:hover {
  background: rgba(255, 255, 255, 0.7);
}

.class-image-wrapper {
  flex-shrink: 0;
}

.class-placeholder-image {
  width: 99px;
  height: 99px;
  border-radius: 50%;
  background: linear-gradient(135deg, #82312d 0%, #a94442 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 42px;
  font-weight: 700;
  overflow: hidden;
}

.class-info {
  flex: 1;
  min-width: 0;
}

.class-schedule {
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  font-size: 14.229px;
  color: #000;
  margin: 0 0 4px 0;
  line-height: 1.2;
}

.class-description {
  font-family: 'Inter', sans-serif;
  font-weight: 400;
  font-size: 14.229px;
  color: #000;
  line-height: 1.4;
}

.class-description p {
  margin: 0;
}

.class-spots {
  flex-shrink: 0;
  text-align: right;
  min-width: 120px;
  align-self: flex-start;
  padding-top: 8px;
}

.class-spots .spots-text {
  font-family: 'Inter', sans-serif;
  font-weight: 400;
  font-size: 14.229px;
  color: #000;
  margin: 0;
  line-height: 1;
}

.class-spots .full-text {
  font-family: 'Inter', sans-serif;
  font-size: 14.229px;
  color: #e53935;
  font-weight: 600;
  margin: 0;
}

/* No Results */
.no-results {
  text-align: center;
  padding: 60px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.no-results p {
  font-size: 16px;
  color: #727272;
  margin: 0;
}

.btn-reset {
  padding: 10px 24px;
  background: #83322e;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-reset:hover {
  background: #6b2825;
}

/* ============================================
   CONTINUE BUTTON
   ============================================ */
.btn-continue {
  width: 100%;
  height: 46.72px;
  font-family: 'Inter', sans-serif;
  font-size: 14.229px;
  font-weight: 700;
  border: none;
  border-radius: 3.557px;
  cursor: pointer;
  background: #83322e;
  color: white;
  transition: background-color 0.2s, transform 0.2s;
  flex-shrink: 0;
}

.btn-continue:hover:not(:disabled) {
  background: #6b2825;
}

.btn-continue:disabled {
  background: #a0a0a0;
  cursor: not-allowed;
}

/* ============================================
   RESPONSIVE STYLES
   ============================================ */
@media (max-width: 1400px) {
  .main-content {
    padding: 50px 60px 40px;
  }

  .main-title {
    font-size: 26px;
    max-width: 950px;
    padding-left: 30px;
  }

  .glass-card {
    max-width: 950px;
    padding: 32px 40px 36px;
  }
}

@media (max-width: 1024px) {
  .main-content {
    padding: 40px 32px;
    min-height: auto;
    margin-left: 280px;
  }

  .main-title {
    font-size: 24px;
    max-width: 900px;
    padding-left: 22px;
  }

  .glass-card {
    max-width: 900px;
    padding: 28px 32px 32px;
    min-height: auto;
  }

  .card-title {
    font-size: 22px;
  }

  .class-card {
    gap: 16px;
    padding: 12px 20px;
    min-height: 110px;
  }

  .class-placeholder-image {
    width: 80px;
    height: 80px;
    font-size: 36px;
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 24px 20px;
    margin-left: 0;
  }

  .sidebar {
    display: none;
  }

  .main-title {
    font-size: 22px;
    letter-spacing: -1px;
    padding-left: 10px;
  }

  .glass-card {
    padding: 24px 20px 28px;
    border-radius: 20px;
  }

  .card-title {
    font-size: 20px;
  }

  .subject-tabs {
    flex-wrap: wrap;
  }

  .subject-tab {
    font-size: 13px;
    padding: 4px 14px;
  }

  .class-cards-wrapper {
    flex-direction: column;
  }

  .scrollbar-track {
    display: none;
  }

  .class-cards-container {
    max-height: 400px;
    padding-right: 0;
  }

  .class-card {
    flex-wrap: wrap;
    gap: 12px;
    padding: 16px;
    min-height: auto;
  }

  .class-card:first-child {
    background: white;
  }

  .class-placeholder-image {
    width: 70px;
    height: 70px;
    font-size: 32px;
  }

  .class-info {
    flex: 1 1 calc(100% - 90px);
  }

  .class-spots {
    flex: 1 1 100%;
    text-align: left;
    padding-top: 0;
    align-self: auto;
  }

  .class-schedule,
  .class-description,
  .class-spots .spots-text {
    font-size: 13px;
  }

  .btn-continue {
    height: 44px;
    font-size: 14px;
  }
}

@media (max-width: 480px) {
  .main-content {
    padding: 16px 12px;
  }

  .main-title {
    font-size: 20px;
    padding-left: 6px;
  }

  .glass-card {
    padding: 20px 16px 24px;
    border-radius: 16px;
  }

  .card-title {
    font-size: 18px;
  }

  .subject-tab {
    font-size: 12px;
    padding: 4px 12px;
    height: 26px;
  }

  .tab-icon {
    width: 18px;
    height: 18px;
  }

  .class-card {
    padding: 12px;
    border-radius: 16px;
  }

  .class-placeholder-image {
    width: 60px;
    height: 60px;
    font-size: 28px;
  }

  .class-schedule,
  .class-description,
  .class-spots .spots-text {
    font-size: 12px;
  }

  .btn-continue {
    height: 42px;
    font-size: 13px;
  }
}
</style>
