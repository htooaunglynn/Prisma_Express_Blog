const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.showCreateForm = async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            orderBy: { name: 'asc' }
        });
        res.render('category/create', { categories });
    } catch (error) {
        console.error('Error loading create form:', error);
        res.status(500).send('Error loading form');
    }
};

exports.createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;
        const authorId = req.session.userId;

        if (!authorId) {
            return res.status(401).send('You must be logged in to create a category');
        }

        if (!name) {
            return res.status(400).send('Category name is required');
        }

        await prisma.category.create({
            data: {
                name,
                description: description || null,
                authorId
            }
        });

        res.redirect('/dashboard/categories');
    } catch (error) {
        console.error('Error creating category:', error);
        res.status(500).send('Error creating category');
    }
};

exports.showEditForm = async (req, res) => {
    try {
        const categoryId = parseInt(req.params.id);
        const category = await prisma.category.findUnique({
            where: { id: categoryId }
        });

        if (!category) {
            return res.status(404).send('Category not found');
        }

        if (category.authorId !== req.session.userId) {
            return res.status(403).send('Unauthorized');
        }

        const categories = await prisma.category.findMany({
            where: { id: { not: categoryId } },
            orderBy: { name: 'asc' }
        });

        res.render('category/edit', { category, categories });
    } catch (error) {
        console.error('Error loading edit form:', error);
        res.status(500).send('Error loading form');
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const categoryId = parseInt(req.params.id);
        const { name, description } = req.body;

        const category = await prisma.category.findUnique({
            where: { id: categoryId }
        });

        if (!category) {
            return res.status(404).send('Category not found');
        }

        if (category.authorId !== req.session.userId) {
            return res.status(403).send('Unauthorized');
        }

        if (!name) {
            return res.status(400).send('Category name is required');
        }

        await prisma.category.update({
            where: { id: categoryId },
            data: {
                name,
                description: description || null
            }
        });

        res.redirect('/dashboard/categories');
    } catch (error) {
        console.error('Error updating category:', error);
        res.status(500).send('Error updating category');
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const categoryId = parseInt(req.params.id);

        const category = await prisma.category.findUnique({
            where: { id: categoryId }
        });

        if (!category) {
            return res.status(404).send('Category not found');
        }

        if (category.authorId !== req.session.userId) {
            return res.status(403).send('Unauthorized');
        }

        await prisma.category.delete({
            where: { id: categoryId }
        });

        res.redirect('/dashboard/categories');
    } catch (error) {
        console.error('Error deleting category:', error);
        res.status(500).send('Error deleting category');
    }
};

exports.showCategoryPosts = async (req, res) => {
    try {
        const categoryId = parseInt(req.params.id);
        
        const category = await prisma.category.findUnique({
            where: { id: categoryId },
            include: {
                posts: {
                    where: { status: 'PUBLISHED' },
                    include: {
                        author: true,
                        category: true
                    },
                    orderBy: { createdAt: 'desc' }
                },
                _count: {
                    select: { posts: true }
                }
            }
        });

        if (!category) {
            return res.status(404).send('Category not found');
        }

        const allCategories = await prisma.category.findMany({
            include: {
                _count: {
                    select: { posts: true }
                }
            },
            orderBy: { name: 'asc' }
        });

        res.render('category/show', { 
            category, 
            posts: category.posts,
            categories: allCategories
        });
    } catch (error) {
        console.error('Error loading category posts:', error);
        res.status(500).send('Error loading category');
    }
};
