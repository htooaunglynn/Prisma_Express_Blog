const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.showProfile = async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.redirect('/auth/login');
        }

        const user = await prisma.user.findUnique({
            where: { id: req.session.userId },
            include: {
                posts: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!user) {
            return res.status(404).send('User not found');
        }

        res.render('profile/show', { user });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error loading profile');
    }
};

exports.showUserProfile = async (req, res) => {
    try {
        const userId = parseInt(req.params.id);

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                posts: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!user) {
            return res.status(404).send('User not found');
        }

        res.render('profile/show', { user });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error loading profile');
    }
};

exports.showEditProfile = async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.redirect('/auth/login');
        }

        const user = await prisma.user.findUnique({
            where: { id: req.session.userId }
        });

        if (!user) {
            return res.status(404).send('User not found');
        }

        res.render('profile/edit', { user });
    } catch (error) {
        console.error(error);
        res.status(500).send('Error loading profile');
    }
};

exports.updateProfile = async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.redirect('/auth/login');
        }

        const { username, email, phone, currentPassword, newPassword } = req.body;

        const user = await prisma.user.findUnique({
            where: { id: req.session.userId }
        });

        if (!user) {
            return res.status(404).send('User not found');
        }

        // Check if email is being changed and if it's already taken
        if (email !== user.email) {
            const existingUser = await prisma.user.findUnique({ where: { email } });
            if (existingUser) {
                return res.status(400).send('Email already in use');
            }
        }

        const updateData = {
            username,
            email,
            phone
        };

        // If user wants to change password
        if (currentPassword && newPassword) {
            const validPassword = await bcrypt.compare(currentPassword, user.password);
            if (!validPassword) {
                return res.status(400).send('Current password is incorrect');
            }
            updateData.password = await bcrypt.hash(newPassword, 10);
        }

        await prisma.user.update({
            where: { id: req.session.userId },
            data: updateData
        });

        res.redirect('/profile');
    } catch (error) {
        console.error(error);
        res.status(500).send('Error updating profile');
    }
};
