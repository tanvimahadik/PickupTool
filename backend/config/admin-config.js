/**
 * Admin Configuration
 * Admin credentials are stored here, NOT in MongoDB
 * This keeps admin completely separate from regular users
 */

const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'Admin@123',
  email: 'admin@cipt.com',
  role: 'admin',
  subscription: 'active'
};

// Function to verify admin credentials
function verifyAdminCredentials(username, password) {
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    return {
      success: true,
      user: {
        username: ADMIN_CREDENTIALS.username,
        email: ADMIN_CREDENTIALS.email,
        role: ADMIN_CREDENTIALS.role,
        subscription: ADMIN_CREDENTIALS.subscription
      }
    };
  }
  return {
    success: false,
    error: 'Invalid admin credentials'
  };
}

// Function to check if user is admin
function isAdmin(username) {
  return username === ADMIN_CREDENTIALS.username;
}

module.exports = {
  ADMIN_CREDENTIALS,
  verifyAdminCredentials,
  isAdmin
};
