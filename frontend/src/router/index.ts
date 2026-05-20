import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../pages/LandingPage.vue'
import LoginPage from '../pages/LoginPage.vue'
import TutorsPage from '../pages/TutorsPage.vue'
import VerifyEmail from '@/pages/VerifyEmail.vue'
import ClassSelectionPage from '../pages/student/ClassSelectionPage.vue'
import SignupFormPage from '../pages/SignupFormPage.vue'
import TutorDashboard from '../pages/tutor/DashboardPage.vue'
import { authApi } from '@/api/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: LandingPage
    },
    {
      path: '/login',
      name: 'login',
      component: LoginPage
    },
    {
      path: '/signup',
      name: 'signup',
      component: SignupFormPage
    },
    {
      path: '/verify-email/:token',
      name: 'verify-email',
      component: VerifyEmail,
    },
    {
      path: '/signup/form',
      name: 'signup-form',
      component: SignupFormPage
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      redirect: () => {
        // Redirect to appropriate dashboard based on role
        const user = authApi.getCurrentUser()
        if (user?.role === 'tutor') {
          return '/tutor/dashboard'
        } else if (user?.role === 'admin') {
          return '/admin/dashboard'
        }
        return '/student/class-selection'
      },
      meta: { requiresAuth: true },
    },
    // Tutor routes with nested layout
    {
      path: '/tutor',
      component: () => import('@/layouts/TutorLayout.vue'),
      meta: { requiresAuth: true, role: 'tutor' },
      children: [
        {
          path: '',
          redirect: '/tutor/dashboard'
        },
        {
          path: 'dashboard',
          name: 'tutor-dashboard',
          component: TutorDashboard,
        },
        {
          path: 'classes/:id',
          name: 'tutor-class-detail',
          component: () => import('@/pages/tutor/ClassDetailPage.vue'),
        },
        {
          path: 'notifications',
          name: 'tutor-notifications',
          component: () => import('@/pages/NotificationsPage.vue'),
        },
        {
          path: 'settings',
          name: 'tutor-settings',
          component: () => import('@/pages/tutor/SettingsPage.vue'),
        },
      ]
    },
    // Admin routes with nested layout
    {
      path: '/admin',
      component: () => import('@/layouts/AdminLayout.vue'),
      meta: { requiresAuth: true, role: 'admin' },
      children: [
        {
          path: '',
          redirect: '/admin/dashboard'
        },
        {
          path: 'dashboard',
          name: 'admin-dashboard',
          component: () => import('@/pages/admin/DashboardPage.vue'),
        },
        {
          path: 'students',
          name: 'admin-students',
          component: () => import('@/pages/admin/StudentsPage.vue'),
        },
        {
          path: 'students/:id',
          name: 'admin-student-detail',
          component: () => import('@/pages/admin/StudentsPage.vue'),
        },
        {
          path: 'tutors',
          name: 'admin-tutors',
          component: () => import('@/pages/admin/TutorsPage.vue'),
        },
        {
          path: 'classes',
          name: 'admin-classes',
          component: () => import('@/pages/admin/ClassesPage.vue'),
        },
        {
          path: 'classes/:id',
          name: 'admin-class-details',
          component: () => import('@/pages/admin/ClassDetailsPage.vue'),
        },
        {
          path: 'schedule',
          name: 'admin-schedule',
          component: () => import('@/pages/admin/SchedulePage.vue'),
        },
        {
          path: 'resources',
          name: 'admin-resources',
          component: () => import('@/pages/admin/ResourcesPage.vue'),
        },
        {
          path: 'emails',
          name: 'admin-emails',
          component: () => import('@/pages/admin/EmailsPage.vue'),
        },
        {
          path: 'notes',
          name: 'admin-notes',
          component: () => import('@/pages/admin/NotesPage.vue'),
        },
        {
          path: 'settings',
          name: 'admin-settings',
          component: () => import('@/pages/admin/SettingsPage.vue'),
        },
        {
          path: 'notifications',
          name: 'admin-notifications',
          component: () => import('@/pages/NotificationsPage.vue'),
        },
      ]
    },
    // Student routes with nested layout
    {
      path: '/student',
      component: () => import('@/layouts/StudentLayout.vue'),
      meta: { requiresAuth: true, role: 'student' },
      children: [
        {
          path: '',
          redirect: '/student/class-selection'
        },
        {
          path: 'class-selection',
          name: 'student-class-selection',
          component: ClassSelectionPage,
        },
        {
          path: 'classes',
          name: 'student-classes',
          component: () => import('@/pages/student/ClassesPage.vue'),
        },
        {
          path: 'classes/:id',
          name: 'student-class-details',
          component: () => import('@/pages/student/ClassDetailPage.vue'),
        },
        {
          path: 'browse',
          name: 'student-browse',
          component: () => import('@/pages/student/ClassSelectionPage.vue'),
        },
        {
          path: 'enrollment-pending/:classId',
          name: 'student-enrollment-pending',
          component: () => import('@/pages/student/PendingEnrolmentPage.vue'),
        },
        {
          path: 'notifications',
          name: 'student-notifications',
          component: () => import('@/pages/NotificationsPage.vue'),
        },
        {
          path: 'upcoming-classes',
          name: 'student-upcoming-classes',
          component: () => import('@/pages/student/UpcomingClassesPage.vue'),
        },
        {
          path: 'settings',
          name: 'student-settings',
          component: () => import('@/pages/student/SettingsPage.vue'),
        },
        {
          path: 'locate',
          name: 'student-locate',
          component: () => import('@/pages/student/LocateAcademyPage.vue'),
        },
      ]
    },
    {
      path: '/student/homework',
      name: 'student-homework',
      component: () => import('@/pages/student/HomeworkPage.vue'),
      meta: { requiresAuth: true, role: 'student' },
    },
    {
      path: '/student/join-class',
      name: 'student-join-class',
      component: () => import('@/pages/student/JoinClassPage.vue'),
      meta: { requiresAuth: true, role: 'student' },
    },
    {
      path: '/tutors',
      name: 'tutors',
      component: TutorsPage,
    },
  ]
})

// Navigation guard
router.beforeEach((to, _from, next) => {
  const isAuthenticated = authApi.isAuthenticated()
  const user = authApi.getCurrentUser()

  // Redirect to login if accessing protected route without auth
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
    return
  }

  // Redirect authenticated users away from login/signup
  if ((to.path === '/login' || to.path === '/signup') && isAuthenticated) {
    next('/dashboard') // This will redirect to role-specific dashboard
    return
  }

  // Check role-based access
  if (to.meta.role && user && user.role !== to.meta.role) {
    // Redirect to their appropriate dashboard
    next('/dashboard')
    return
  }

  next()
})

export default router
