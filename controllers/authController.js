const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const prisma = new PrismaClient();

exports.showRegister = async (req, res) => {
    res.render('auth/register');
};

exports.register = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).send('User already exists');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                username: email.split('@')[0],
                phone: ''
            }
        });

        // Set session
        req.session.userId = user.id;
        res.redirect('/');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error registering user');
    }
};

exports.showLogin = async (req, res) => {
    res.render('auth/login');
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(400).send('Invalid credentials');
        }

        // Check password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(400).send('Invalid credentials');
        }

        // Set session
        req.session.userId = user.id;
        res.redirect('/');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error logging in');
    }
};

exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).send('Error logging out');
        }
        res.redirect('/');
    });
}

exports.showForgotPassword = async (req, res) => {
    res.render('auth/forgotPassword');
}

exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        return res.status(400).send('No user found with that email');
    }
    // Generate token
    const token = crypto.randomBytes(32).toString('hex');
    const tokenExpiry = new Date(Date.now() + 3600000); // 1 hour expiry
    await prisma.user.update({
        where: { email },
        data: {
            resetToken: token,
            resetTokenExpiry: tokenExpiry
        }
    });
    // Show token for demo/testing
    res.send(`Your password reset token (valid for 1 hour): <br><b>${token}</b><br>Use this token at /auth/reset-password/:token`);
}
exports.showResetPassword = async (req, res) => {
    const { token } = req.params;
    const user = await prisma.user.findFirst({
        where: {
            resetToken: token,
            resetTokenExpiry: {
                gt: new Date()
            }
        }
    });
    if (!user) {
        return res.status(400).send('Invalid or expired token');
    }
    res.render('auth/reset-password', { token });
};

exports.resetPassword = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;
    const user = await prisma.user.findFirst({
        where: {
            resetToken: token,
            resetTokenExpiry: {
                gt: new Date()
            }
        }
    });
    if (!user) {
        return res.status(400).send('Invalid or expired token');
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.update({
        where: { id: user.id },
        data: {
            password: hashedPassword,
            resetToken: null,
            resetTokenExpiry: null
        }
    });
    res.send('Password has been reset. You can now log in.');
};
// Reset password by token is removed for general flow
