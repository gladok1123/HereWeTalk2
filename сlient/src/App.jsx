import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Загрузить посты
  const fetchPosts = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/posts');
      setPosts(res.data);
    } catch (err) {
      console.error('Ошибка загрузки постов');
    }
  };

  useEffect(() => {
    fetchPosts();
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);

  // Отправить пост
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:3001/api/posts', { content });
      setContent('');
      fetchPosts();
    } catch (err) {
      alert('Ошибка публикации');
    }
  };

  // Тестовая регистрация
  const handleRegister = async () => {
    try {
      const res = await axios.post('http://localhost:3001/api/auth/register', {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });
      const { token } = res.data;
      localStorage.setItem('token', token);
      setToken(token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } catch (err) {
      alert('Почта уже занята');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <header className="p-4 border-b bg-white dark:bg-gray-800">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">SafeNet</h1>
          {!token ? (
            <button onClick={handleRegister} className="text-sm underline">
              Войти (тест)
            </button>
          ) : (
            <span className="text-sm">Вы вошли</span>
          )}
        </div>
      </header>

      <main className="container mx-auto p-4">
        {token && (
          <form onSubmit={handleSubmit} className="mb-6">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Что у вас нового?"
              className="w-full p-3 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              rows="3"
            />
            <button
              type="submit"
              className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Опубликовать
            </button>
          </form>
        )}

        <div>
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-white dark:bg-gray-800 p-4 mb-4 rounded-xl shadow transition hover:shadow-md"
            >
              <div className="flex items-center mb-2">
                <img
                  src={post.author.avatar || 'https://via.placeholder.com/40'}
                  alt="avatar"
                  className="w-8 h-8 rounded-full mr-2"
                />
                <span className="font-semibold">{post.author.name}</span>
              </div>
              <p className="mb-2">{post.content}</p>
              <span className="text-sm text-gray-500">
                {new Date(post.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
