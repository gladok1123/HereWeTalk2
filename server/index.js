const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

dotenv.config();
const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Middleware: проверка JWT
const authenticate = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Доступ запрещён' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Неверный токен' });
  }
};

// Регистрация
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  const hashed = await bcrypt.hash(password, 12);
  try {
    const user = await prisma.user.create({
      data: { name, email, password: hashed },
    });
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, user: { id: user.id, name, email, avatar: user.avatar } });
  } catch (err) {
    res.status(400).json({ message: 'Почта уже используется' });
  }
});

// Вход
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(400).json({ message: 'Неверные данные' });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: 'Неверные данные' });

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, user: { id: user.id, name: user.name, email, avatar: user.avatar } });
});

// Получить все посты
app.get('/api/posts', async (req, res) => {
  const posts = await prisma.post.findMany({
    include: { author: { select: { name: true, avatar: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(posts);
});

// Создать пост (только для авторизованных)
app.post('/api/posts', authenticate, async (req, res) => {
  const { content } = req.body;
  try {
    const post = await prisma.post.create({
      data: {
        content,
        author: { connect: { id: req.userId } },
      },
      include: { author: { select: { name: true, avatar: true } } },
    });
    res.status(201).json(post);
  } catch (err) {
    res.status(400).json({ message: 'Ошибка создания поста' });
  }
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`🚀 Бэкенд запущен на http://localhost:${PORT}`);
});
