
const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if(existingUser) {
            res.status(400).json({ message: 'User already exists' });
            return;
        }
        const hashedPassword  = await bcrypt.hash(password, 10);
        const user = new User({
            name , email , password: hashedPassword
        })
        await user.save();
        res.status(201).json({ message: 'User registered successfully' });

    }catch (error) {
        res.status(500).json({ message: 'Error registering user', error: error.message });
    }
}


const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: 'Invalid credentials'
            });
        }

        // Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid credentials'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        // Send response
        res.status(200).json({
            message: 'Login successful',
            token: token
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error logging in user',
            error: error.message
        });
    }
};

module.exports ={registerUser, loginUser} ;