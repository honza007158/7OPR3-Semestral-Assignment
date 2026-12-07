# Frontend plán: React + Vite

**Cíl:** jednoduché SPA se stránkou pro přihlášení (případně registraci) a chráněnou stránkou zobrazující data (úkoly) z backendu. UI nemusí být složité, důležitá je funkčnost a práce s tokenem.

**Předpoklady:** backend běží na `http://localhost:8080`, má endpointy `/api/auth/login`, `/api/auth/register`, `/api/tasks` a při špatném přihlášení vrací 401. Odpověď loginu: `{ token, username, role }`.

---

## Fáze 0: Založení projektu

```bash
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install react-router-dom axios
npm run dev      # http://localhost:5173
```

- [ ] Vytvořit `.env`:
  ```
  VITE_API_URL=http://localhost:8080/api
  ```
- [ ] Ověřit, že dev server běží (výchozí stránka Vite).
- [ ] Smazat šablonový obsah (`App.css`, ukázkové logo a počítadlo v `App.jsx`).

> Port 5173 musí odpovídat `app.cors.allowed-origin` v backendu.

---

## Fáze 1: Struktura složek

```
src/
├── api/
│   └── axios.js              instance + interceptory
├── context/
│   └── AuthContext.jsx       token, login, logout
├── components/
│   ├── ProtectedRoute.jsx
│   └── Navbar.jsx            jméno uživatele + tlačítko Odhlásit
├── pages/
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx      (volitelné)
│   └── TasksPage.jsx
├── App.jsx                   routy
├── main.jsx                  BrowserRouter + AuthProvider
└── index.css                 základní styly
```

---

## Fáze 2: API vrstva (axios)

`src/api/axios.js`:

```js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api',
});

// Přidá token ke každému požadavku
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Při 401 mimo přihlašovací endpointy (token expiroval) odhlásí uživatele
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthCall = err.config?.url?.startsWith('/auth/');
    if (err.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
```

Proč výjimka pro `/auth/`: špatné heslo při loginu také vrací 401. Bez výjimky by se stránka při překlepu v hesle jen znovu načetla a uživatel by neviděl chybovou hlášku.

---

## Fáze 3: Autentizační kontext

`src/context/AuthContext.jsx`:

```jsx
import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [username, setUsername] = useState(() => localStorage.getItem('username'));

  const saveSession = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('username', data.username);
    setToken(data.token);
    setUsername(data.username);
  };

  const login = async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password });
    saveSession(data);
  };

  const register = async (username, password) => {
    const { data } = await api.post('/auth/register', { username, password });
    saveSession(data);   // pokud backend vrací token i po registraci
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken(null);
    setUsername(null);
  };

  return (
    <AuthContext.Provider value={{ token, username, isAuthenticated: !!token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

Poznámka: token v `localStorage` je pro školní projekt v pořádku. Mezi nevýhody patří zranitelnost vůči XSS, což lze zmínit v README jako známé omezení (alternativa: httpOnly cookie).

---

## Fáze 4: Ochrana rout

`src/components/ProtectedRoute.jsx`:

```jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}
```

`src/App.jsx`:

```jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TasksPage from './pages/TasksPage';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/tasks" replace />} />
    </Routes>
  );
}
```

`src/main.jsx`:

```jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
```

- [ ] Ověřit: otevřít `/tasks` bez přihlášení → přesměrování na `/login`.

---

## Fáze 5: Přihlašovací stránka

`src/pages/LoginPage.jsx` – požadavky:

- Formulář: `username`, `password`, tlačítko Přihlásit.
- Stavy: `loading` (tlačítko zakázané během požadavku), `error` (chybová hláška).
- Po úspěchu `navigate('/tasks')`.
- Při chybě 401: „Nesprávné jméno nebo heslo", jinak obecná hláška („Server není dostupný").
- Odkaz na registraci.
- Pokud je uživatel už přihlášen, rovnou přesměrovat na `/tasks`.

Skelet:

```jsx
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/tasks" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/tasks');
    } catch (err) {
      setError(err.response?.status === 401
        ? 'Nesprávné jméno nebo heslo.'
        : 'Přihlášení se nezdařilo. Zkus to znovu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-card">
      <h1>Přihlášení</h1>
      <form onSubmit={handleSubmit}>
        <input name="username" placeholder="Uživatelské jméno" value={form.username}
               onChange={handleChange} required autoFocus />
        <input name="password" type="password" placeholder="Heslo" value={form.password}
               onChange={handleChange} required />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>{loading ? 'Přihlašuji…' : 'Přihlásit'}</button>
      </form>
      <p>Nemáš účet? <Link to="/register">Registrovat se</Link></p>
    </main>
  );
}
```

**RegisterPage** (volitelná, ale užitečná, jinak se nově vzniklý uživatel nedá vytvořit): stejná struktura, volá `register`. Na chybu 409 zobrazit „Uživatel už existuje", na 400 chyby validace.

---

## Fáze 6: Stránka s daty (TasksPage)

### Minimum (splňuje zadání)
- Při načtení `GET /tasks` a vykreslení seznamu/tabulky (`title`, `description`, `done`, `createdAt`).
- Stavy `loading`, `error`, prázdný seznam („Zatím žádné úkoly").
- Navbar se jménem uživatele a tlačítkem Odhlásit.

### Rozšíření (pokud zbude čas)
- Formulář pro přidání úkolu (`POST /tasks`) → po úspěchu přidat do stavu.
- Checkbox „hotovo" (`PUT /tasks/{id}`).
- Tlačítko Smazat (`DELETE /tasks/{id}`) → odebrat ze stavu.

Skelet:

```jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function TasksPage() {
  const { username, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/tasks')
      .then((res) => setTasks(res.data))
      .catch(() => setError('Nepodařilo se načíst úkoly.'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <main className="container">
      <header className="topbar">
        <span>Přihlášen: <strong>{username}</strong></span>
        <button onClick={handleLogout}>Odhlásit</button>
      </header>

      <h1>Moje úkoly</h1>
      {loading && <p>Načítám…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && tasks.length === 0 && <p>Zatím žádné úkoly.</p>}

      <ul className="task-list">
        {tasks.map((t) => (
          <li key={t.id} className={t.done ? 'done' : ''}>
            <h3>{t.title}</h3>
            <p>{t.description}</p>
            <small>{new Date(t.createdAt).toLocaleString('cs-CZ')}</small>
          </li>
        ))}
      </ul>
    </main>
  );
}
```

Postup pro rozšíření (CRUD):
1. `handleAdd`: `api.post('/tasks', {title, description, done: false})` → `setTasks([res.data, ...tasks])`
2. `handleToggle(task)`: `api.put('/tasks/' + id, {...task, done: !task.done})` → nahradit položku ve stavu
3. `handleDelete(id)`: `api.delete('/tasks/' + id)` → `setTasks(tasks.filter(...))`

---

## Fáze 7: Styly

Stačí jednoduchý `index.css` (bez knihovny):
- vycentrovaná karta pro login/registraci (`.auth-card`, max-width ~360px)
- `.container` s max-width ~700px
- základní vzhled formulářů, tlačítek a `.error` (červený text)
- `.done` (přeškrtnutý titulek)

Volitelně Bootstrap/Tailwind, ale pro zadání to není potřeba.

---

## Fáze 8: Ruční testování

| # | Scénář | Očekávání |
|---|---|---|
| 1 | Otevřít `/tasks` bez přihlášení | přesměrování na `/login` |
| 2 | Login se špatným heslem | chybová hláška, zůstane na loginu |
| 3 | Login se správným heslem | přesměrování na `/tasks`, zobrazí se úkoly |
| 4 | Obnovit stránku (F5) po přihlášení | zůstane přihlášen |
| 5 | Odhlásit | přesměrování na `/login`, `/tasks` už nejde otevřít |
| 6 | Smazat token v DevTools → akce na stránce | 401 → přesměrování na `/login` |
| 7 | Registrace existujícího jména | hláška „Uživatel už existuje" |
| 8 | Dva různí uživatelé | každý vidí jen své úkoly |
| 9 | Zastavený backend | srozumitelná chybová hláška, ne bílá obrazovka |

V DevTools → Network ověřit, že požadavky na `/tasks` mají hlavičku `Authorization: Bearer ...`. Při CORS chybě v konzoli zkontrolovat `app.cors.allowed-origin` v backendu.

---

## Fáze 9: Build a nasazení (volitelné)

- `npm run build` vytvoří složku `dist/`.
- Případně lze `dist/` zkopírovat do `src/main/resources/static` v backendu (pak běží vše na jednom portu). V takovém případě je potřeba v Spring Security povolit statické soubory a zajistit fallback na `index.html` pro React Router.
- Pro zadání bohatě stačí spuštění dvou procesů (backend + `npm run dev`).

---

## Finální checklist

- [ ] Přihlašovací stránka funguje a zobrazuje chyby
- [ ] Stránka s daty je dostupná jen po přihlášení
- [ ] Token se posílá v hlavičce `Authorization` u každého požadavku
- [ ] Odhlášení maže token a vrací na login
- [ ] Expirace tokenu (401) uživatele odhlásí
- [ ] Zobrazují se stavy načítání, chyby a prázdného seznamu
- [ ] README: jak spustit (`npm install`, `npm run dev`), adresa backendu, testovací účty
