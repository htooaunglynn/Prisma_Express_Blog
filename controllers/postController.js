const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const listPosts = async (req, res) => {
    try {
        const posts = await prisma.post.findMany({
            where: { authorId: req.session.userId },
            include: { author: true }
        });
        res.render('posts/index', { posts });
    } catch (error) {
        res.status(500).send(error.message);
    }
};

const showPost = async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
        return res.status(400).send('Invalid post ID');
    }
    try {
        const post = await prisma.post.findUnique({
            where: { id: id },
            include: { author: true }
        });
        if (!post) {
            return res.status(404).send('Post not found');
        }
        res.render('posts/show', { post, userId: req.session.userId });
    } catch (error) {
        res.status(500).send(error.message);
    }
};

const showCreateForm = async (req, res) => {
    try {
        const categories = await prisma.category.findMany({
            where: { authorId: req.session.userId }
        });
        res.render('posts/create', { categories });
    } catch (error) {
        res.status(500).send(error.message);
    }
};

const createPost = async (req, res) => {
    const { title, content, excerpt, category, meta, status, published_date } = req.body;
    try {
        // Parse status
        const postStatus = status === 'Published' ? 'PUBLISHED' :
            status === 'Pending Review' ? 'PENDING_REVIEW' : 'DRAFT';

        // Handle featured image if uploaded
        let featuredImage = null;
        if (req.file) {
            featuredImage = `/uploads/${req.file.filename}`;
        }

        // Create post data
        const postData = {
            title,
            content,
            excerpt: excerpt || null,
            featuredImage,
            metaDescription: meta || null,
            status: postStatus,
            publishDate: published_date ? new Date(published_date) : null,
            authorId: req.session.userId,
            categoryId: category ? parseInt(category) : null
        };

        await prisma.post.create({
            data: postData
        });

        res.redirect('/posts');
    } catch (error) {
        res.status(500).send(error.message);
    }
};

const showEditForm = async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const post = await prisma.post.findUnique({
            where: { id }
        });
        if (!post || post.authorId !== req.session.userId) {
            return res.status(403).send('Forbidden');
        }

        const categories = await prisma.category.findMany({
            where: { authorId: req.session.userId }
        });

        res.render('posts/edit', { post, categories });
    } catch (error) {
        res.status(500).send(error.message);
    }
};

const updatePost = async (req, res) => {
    const id = parseInt(req.params.id);
    const { title, content, excerpt, category, meta, status, published_date } = req.body;
    try {
        const post = await prisma.post.findUnique({
            where: { id }
        });
        if (!post || post.authorId !== req.session.userId) {
            return res.status(403).send('Forbidden');
        }

        // Parse status
        const postStatus = status === 'Published' ? 'PUBLISHED' :
            status === 'Pending Review' ? 'PENDING_REVIEW' : 'DRAFT';

        // Handle featured image if uploaded
        let featuredImage = post.featuredImage;
        if (req.file) {
            featuredImage = `/uploads/${req.file.filename}`;
        }

        // Update post data
        const postData = {
            title,
            content,
            excerpt: excerpt || null,
            featuredImage,
            metaDescription: meta || null,
            status: postStatus,
            publishDate: published_date ? new Date(published_date) : null,
            categoryId: category ? parseInt(category) : null
        };

        await prisma.post.update({
            where: { id },
            data: postData
        });

        res.redirect('/posts');
    } catch (error) {
        res.status(500).send(error.message);
    }
};

const deletePost = async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        const post = await prisma.post.findUnique({
            where: { id }
        });
        if (!post || post.authorId !== req.session.userId) {
            return res.status(403).send('Forbidden');
        }
        await prisma.post.delete({
            where: { id }
        });
        res.redirect('/posts');
    } catch (error) {
        res.status(500).send(error.message);
    }
};

module.exports = {
    listPosts,
    showPost,
    showCreateForm,
    createPost,
    showEditForm,
    updatePost,
    deletePost
};
