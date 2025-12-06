const dotenv = require('dotenv')
dotenv.config()

const express = require('express');
const app = express()
const session = require('express-session')
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const path = require('path')

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            secure: false,
            httpOnly: true,
            maxAge: 100 * 60 * 60
        }
    })
)

app.use((req, res, next) => {
    res.locals.userId = req.session.userId;
    next();
})

const authRoutes = require('./routes/authRoute');
app.use('/auth', authRoutes);

const postRoutes = require('./routes/postRoute');
app.use('/posts', postRoutes);

const profileRoutes = require('./routes/profileRoute');
app.use('/profile', profileRoutes);

const dashboardRoutes = require('./routes/dashboardRoute');
app.use('/dashboard', dashboardRoutes);

const categoryRoutes = require('./routes/categoryRoute');
app.use('/categories', categoryRoutes);

app.get('/', async (_req, res) => {
    try {
        const posts = await prisma.post.findMany({
            where: { status: 'PUBLISHED' },
            include: { 
                author: true,
                category: true
            },
            orderBy: { createdAt: 'desc' },
            take: 20
        })
        
        const categories = await prisma.category.findMany({
            include: {
                _count: {
                    select: { posts: true }
                }
            },
            orderBy: { name: 'asc' }
        })
        
        res.render('index', { posts, categories })
    } catch (error) {
        console.error('Error loading homepage:', error)
        res.status(500).send(error)
    }
})

const PORT = process.env.PORT || 3200;

app.listen(PORT, console.log("Running"))
