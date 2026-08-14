const validateRegister = (data) => {
  const { name, email, password, confirmPassword } = data;
  if (!name || !email || !password || !confirmPassword) {
    throw new Error('Please include all fields');
  }
  if (password !== confirmPassword) {
    throw new Error('Passwords do not match');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters');
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new Error('Please include a valid email');
  }
};

const validateLogin = (data) => {
  const { email, password } = data;
  if (!email || !password) {
    throw new Error('Please include all fields');
  }
};

module.exports = {
  validateRegister,
  validateLogin,
};
