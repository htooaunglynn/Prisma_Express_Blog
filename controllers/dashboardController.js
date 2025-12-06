const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.showDashboard = async (req, res) => {
    try {
        const userId = req.session.userId;

        // Get user info
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { username: true, email: true }
        });

        // Get stats
        const totalPosts = await prisma.post.count({
            where: { authorId: userId }
        });

        const totalViews = await prisma.post.aggregate({
            where: { authorId: userId },
            _sum: { views: true }
        });

        // Get recent posts
        const recentPosts = await prisma.post.findMany({
            where: { authorId: userId },
            include: { 
                category: true,
                author: true
            },
            orderBy: { createdAt: 'desc' },
            take: 10
        });

        res.render('dashboard/dashboard', {
            user,
            stats: {
                totalPosts,
                totalViews: totalViews._sum.views || 0
            },
            recentPosts
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).send('Error loading dashboard');
    }
};

exports.showCategories = async (req, res) => {
    try {
        const userId = req.session.userId;
        const categories = await prisma.category.findMany({
            where: { authorId: userId },
            include: {
                _count: {
                    select: { posts: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.render('dashboard/categories', { categories });
    } catch (error) {
        console.error('Error loading categories:', error);
        res.status(500).send('Error loading categories');
    }
};



exports.showPosts = async (req, res) => {
    try {
        const userId = req.session.userId;
        const { search, category, status } = req.query;
        
        // Build where clause
        const where = { authorId: userId };
        
        if (search) {
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { content: { contains: search, mode: 'insensitive' } }
            ];
        }
        
        if (category) {
            where.category = {
                name: category
            };
        }
        
        if (status) {
            where.status = status;
        }
        
        const posts = await prisma.post.findMany({
            where,
            include: {
                category: true,
                author: true
            },
            orderBy: { createdAt: 'desc' }
        });

        res.render('dashboard/posts', { posts });
    } catch (error) {
        console.error('Error loading posts:', error);
        res.status(500).send('Error loading posts');
    }
};

exports.showUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            include: {
                _count: {
                    select: { posts: true }
                }
            },
            orderBy: { id: 'desc' }
        });

        res.render('dashboard/users', { users });
    } catch (error) {
        console.error('Error loading users:', error);
        res.status(500).send('Error loading users');
    }
};
