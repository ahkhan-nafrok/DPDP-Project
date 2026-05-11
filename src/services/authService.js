// src/services/authService.js
// Mock authentication — replace api calls with real ones when backend is ready.

const MOCK_USERS = [
  { id: 1, name: 'Admin User',   email: 'admin@dpdp.com',   password: 'admin123',   role: 'ADMIN',   avatar: 'AU' },
  { id: 2, name: 'Manager Priya', email: 'manager@dpdp.com', password: 'manager123', role: 'MANAGER', avatar: 'MP' },
  { id: 3, name: 'Viewer Rahul',  email: 'viewer@dpdp.com',  password: 'viewer123',  role: 'VIEWER',  avatar: 'VR' },
];

function simulateDelay(ms = 600) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function generateFakeJWT(user) {
  // Not a real JWT — just a base64 payload for demo purposes
  const payload = btoa(JSON.stringify({ sub: user.email, role: user.role, exp: Date.now() + 86400000 }));
  return `mock.${payload}.signature`;
}

export const authService = {
  async login(email, password) {
    await simulateDelay(700);
    const user = MOCK_USERS.find(u => u.email === email && u.password === password);
    if (!user) throw new Error('Invalid email or password.');
    const { password: _, ...safeUser } = user;
    const token = generateFakeJWT(safeUser);
    return { token, user: safeUser };
  },

  async logout() {
    await simulateDelay(200);
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_data');
  },

  getCurrentUser() {
    try {
      const raw = localStorage.getItem('user_data');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
};

export default authService;