const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

console.log('Auth Controller:', {
    registerUser: typeof authController.registerUser,
    loginUser: typeof authController.loginUser,
    googleLogin: typeof authController.googleLogin
});

router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser);
router.post('/google', authController.googleLogin);

module.exports = router;