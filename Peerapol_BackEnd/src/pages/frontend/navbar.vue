<template>
  <div class="navbar">
    <div class="logo">
      <router-link to="/">
        <img :src="logo" alt="Logo" />
      </router-link>
    </div>
    <div class="wrapper">
      <router-link to="/">Home</router-link>
      <router-link to="/products">Products</router-link>

      <template v-if="username">
        <div class="user-info">
          <img :src="avatarUrl" alt="Avatar" class="avatar" />
          <span>{{ username }}</span>
        </div>
        <div class="logout">
          <button class="logout-btn" @click="logout">Logout</button>
        </div>
      </template>

      <div v-else>
        <router-link to="/login">Login</router-link>
      </div>
    </div>
  </div>
</template>

<script>
import logo from "@/assets/god.png";
import emitter from "@/eventBus.js";

export default {
  name: "Navbar",
  data() {
  return {
    logo,
    user: this.safeParseUser(localStorage.getItem('user'))
  };
},
computed: {
  username() { return this.user?.username || ''; },
  avatarUrl() {
    return this.user?.avatar
      ? `http://localhost:3000/uploads/${this.user.avatar}`
      : "https://dummyimage.com/40x40/cccccc/000000.png&text=Avatar";
  }
},
methods: {
  safeParseUser(value) {
    try { return value ? JSON.parse(value) : null; }
    catch { return null; }
  },
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.user = null;
    this.$router.push('/login');
  },
},

};
</script>

<style scoped>
/* Navbar Styles */
@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap");

/* ================= Navbar ================= */
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #1a1a1a; /* ดำเข้ม */
  padding: 10px 30px;
  font-family: 'Poppins', sans-serif;
  box-shadow: 0 4px 10px rgba(0,0,0,0.3);
  color: #fff;
  gap: 20px;
}

.logo img {
  height: 60px;
  transition: transform 0.3s ease;
}

.logo:hover img {
  transform: scale(1.1);
}

.wrapper {
  display: flex;
  align-items: center;
  gap: 20px;
}

.navbar a {
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  font-size: 18px;
  padding: 8px 12px;
  border-radius: 6px;
  transition: 0.3s;
}

.navbar a:hover {
  background-color: #e10600; /* แดงสด */
  color: #fff;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e10600;
}

.logout-btn {
  padding: 8px 16px;
  background-color: #e10600;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.3s;
}

.logout-btn:hover {
  background-color: #b80000;
}

</style>
