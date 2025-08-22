import { createWebHistory, createRouter } from 'vue-router';
import Index from '@/pages/frontend/index.vue';
import Login from '@/pages/frontend/login.vue';
import Signup from '@/pages/frontend/signup.vue';
import Products from '@/pages/frontend/products.vue';
import ProductDetail from '@/pages/frontend/productdetail.vue';
import NotFound from '@/pages/frontend/notfound.vue';
import Dashboard from '@/pages/backend/dashboard.vue';

const routes = [
  { path: '/', name: 'index', component: Index },
  { path: '/login', name: 'login', component: Login },
  { path: '/signup', name: 'signup', component: Signup },
  { path: '/products', name: 'products', component: Products },
  { path: '/products/:id', name: 'ProductDetail', component: ProductDetail, props: true },
  { path: '/dashboard', name: 'dashboard', component: Dashboard },
  { path: '/:catchAll(.*)', name: 'NotFound', component: NotFound }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation Guard
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const role = user?.role;

  const publicPaths = ['/', '/login', '/signup', '/products'];

  // หน้า public เข้าได้เลย
  if (publicPaths.includes(to.path) || to.path.startsWith('/products/')) {
    return next();
  }

  // ถ้า user ไม่มี token -> login
  if (!token) return next('/login');

  // ถ้า user เข้า login/signup แต่ล็อกอินแล้ว -> redirect ตาม role
  if ((to.path === '/login' || to.path === '/signup') && token) {
    return role === 'admin' ? next('/dashboard') : next('/');
  }

  // ถ้าเข้า dashboard ต้องเป็น admin
  if (to.path === '/dashboard' && role !== 'admin') return next('/login');

  next();
});

export default router;
