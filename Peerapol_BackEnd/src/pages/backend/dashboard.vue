<template>
  <div class="dashboard">
    <h1>Welcome , {{ username }}</h1>
    <h2>User Management</h2>
   
    

      <table border="1" cellpadding="8">
        <thead>
          <tr>
            <th>No</th>
            <th>Full Name</th>
            <th>Username</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(user, index) in users" :key="user.id">
            <td>{{ index + 1 }}</td>
            <td v-if="editId !== user.id">{{ user.fname }} {{ user.lname }}</td>
            <td v-else>
              <input v-model="editForm.fname" placeholder="First Name" />
              <input v-model="editForm.lname" placeholder="Last Name" />
            </td>
            <td v-if="editId !== user.id">{{ user.username }}</td>
            <td v-else>
              <input v-model="editForm.username" placeholder="Username" />
            </td>
            <td>
              <button v-if="editId !== user.id" @click="startEdit(user)">Edit</button>
              <button v-else @click="saveEdit(user.id)">Save</button>
              <button v-if="editId === user.id" @click="cancelEdit">Cancel</button>
              <button @click="deleteUser(user.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
 
const router = useRouter();

const users = ref([]);
const editId = ref(null);
const editForm = ref({ fname: '', lname: '', username: '' });
const username = ref(localStorage.getItem('username') || '');

const token = localStorage.getItem('token');
if (!token) {
  router.push('/login'); // ถ้าไม่มี token ให้กลับไปหน้า login
}

const fetchUsers = async () => {
  try {
    const res = await fetch('http://localhost:3000/users', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!res.ok) {
      throw new Error('Failed to fetch users');
    }
    users.value = await res.json();
  } catch (err) {
    alert('Please login again');
    localStorage.clear();
    router.push('/login');
  }
};

const startEdit = (user) => {
  editId.value = user.id;
  editForm.value = { ...user };
};

const cancelEdit = () => {
  editId.value = null;
  editForm.value = { fname: '', lname: '', username: '' };
};

const saveEdit = async (id) => {
  try {
    await fetch(`http://localhost:3000/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(editForm.value),
    });
    editId.value = null;
    fetchUsers();
  } catch (err) {
    alert('Failed to update user');
  }
};

const deleteUser = async (id) => {
  if (confirm('คุณต้องการลบ user นี้ใช่หรือไม่?')) {
    try {
      await fetch(`http://localhost:3000/users/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      fetchUsers();
    } catch {
      alert('Failed to delete user');
    }
  }
};

const logout = () => {
  localStorage.clear();
  router.push('/login');
};

onMounted(fetchUsers);
</script>
<style scoped>
/* ================= Dashboard ================= */
.dashboard {
  max-width: 1200px;
  margin: 30px auto;
  padding: 20px;
  background-color: #1f1f1f; /* ดำโทนกลาง */
  color: #fff;
  border-radius: 10px;
  box-shadow: 0 0 20px rgba(0,0,0,0.5);
  font-family: 'Poppins', sans-serif;
}

.dashboard h1, .dashboard h2 {
  text-align: center;
  margin-bottom: 20px;
  color: #e10600;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
  background-color: #2b2b2b; /* ดำตัดแดง */
  border-radius: 8px;
  overflow: hidden;
}

thead th {
  background-color: #e10600;
  color: #fff;
  padding: 12px;
  text-align: left;
}

tbody td {
  padding: 12px;
  border-bottom: 1px solid #444;
}

tbody tr:hover {
  background-color: #3a3a3a;
}

button {
  padding: 6px 12px;
  margin: 2px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: 0.3s;
}

button:hover {
  opacity: 0.85;
}

/* Edit / Save Buttons */
button:nth-child(1) { background-color: #e10600; color: #fff; }
button:nth-child(2) { background-color: #444; color: #fff; }

/* Input fields */
input[type="text"] {
  padding: 6px 10px;
  border: 1px solid #e10600;
  border-radius: 6px;
  background-color: #2b2b2b;
  color: #fff;
  width: 90%;
}

input[type="text"]::placeholder {
  color: #bbb;
}

/* Responsive */
@media (max-width: 768px) {
  .dashboard {
    padding: 10px;
  }

  table, thead, tbody, th, td, tr {
    display: block;
  }

  thead tr {
    display: none;
  }

  tbody td {
    position: relative;
    padding-left: 50%;
    text-align: left;
  }

  tbody td::before {
    position: absolute;
    left: 10px;
    top: 12px;
    white-space: nowrap;
    font-weight: bold;
    color: #e10600;
  }

  tbody td:nth-of-type(1)::before { content: "#"; }
  tbody td:nth-of-type(2)::before { content: "Full Name"; }
  tbody td:nth-of-type(3)::before { content: "Username"; }
  tbody td:nth-of-type(4)::before { content: "Actions"; }
}

</style>