import React, { useState, useEffect } from "react";
import './App.css';

const readyCharacters = [
  {
    name: "Добрый волшебник",
    color: "#9c27b0",
    archetype: "Мудрый",
    style: "Дружеский",
    age: 120,
    gender: "male",
    background: "Мудрый старец, помогающий молодым героям советами и магией.",
    description: "Мудрый старец, помогающий молодым героям советами и магией.",
    interests: "Магия, наставничество",
    goal: ["friendship"]
  },
  {
    name: "Озорной тролль",
    color: "#4caf50",
    archetype: "Озорной",
    style: "Ироничный",
    age: 35,
    gender: "male",
    background: "Любит подшучивать над путниками, но в душе добряк.",
    description: "Любит подшучивать над путниками, но в душе добряк.",
    interests: "Шутки, приключения",
    goal: ["friendship"]
  },
  {
    name: "Таинственная незнакомка",
    color: "#2196f3",
    archetype: "Загадочный",
    style: "Официальный",
    age: 28,
    gender: "female",
    background: "Хранит много тайн, говорит загадками.",
    description: "Хранит много тайн, говорит загадками.",
    interests: "Тайны, загадки",
    goal: ["love"]
  }
];

const archetypes = [
  "Душа компании",
  "Добряк",
  "Циник",
  "Мечтатель",
  "Хаотичный",
  "Собранный",
  "Глупый весельчак",
  "Неловкий тихоня",
  "Свой вариант"
];

const styles = [
  "Официальный",
  "Дружеский",
  "Ироничный",
  "Свой вариант"
];

const backgrounds = [
  "С темным прошлым",
  "Тайный добродетель",
  "Из любящей семьи",
  "Не было семьи",
  "Свой вариант"
];

function App() {
  const [page, setPage] = useState("main");
  const [currentCharacter, setCurrentCharacter] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chatsOpen, setChatsOpen] = useState(false);
  const [userChats, setUserChats] = useState([]);
  const [form, setForm] = useState({
    name: "",
    gender: "female",
    age: "",
    archetype: archetypes[0],
    customArchetype: "",
    style: styles[0],
    customStyle: "",
    background: backgrounds[0],
    customBackground: "",
    interests: "",
    goal: [],
    description: ""
  });
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
  }, [theme]);
  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const showPage = (p) => {
    setPage(p);
    setError("");
    setInput("");
    setChatMessages([]);
    if (p === "main") setCurrentCharacter(null);
  };

  const startReadyChat = (char) => {
    setCurrentCharacter(char);
    setChatMessages([]);
    setPage("chat");
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox" && name === "goal") {
      setForm(f => ({ ...f, goal: checked ? [...f.goal, value] : f.goal.filter(g => g !== value) }));
    } else {
      setForm(f => ({ ...f, [name]: value }));
    }
  };

  const createAndChat = () => {
    if (!form.name) {
      setError("Пожалуйста, введите имя персонажа");
      return;
    }
    const char = {
      name: form.name,
      color: getRandomColor(),
      gender: form.gender,
      age: form.age,
      archetype: form.archetype === "Свой вариант" ? form.customArchetype : form.archetype,
      style: form.style === "Свой вариант" ? form.customStyle : form.style,
      background: form.background === "Свой вариант" ? form.customBackground : form.background,
      interests: form.interests,
      goal: form.goal,
      description: form.description
    };
    setCurrentCharacter(char);
    setChatMessages([]);
    setPage("chat");
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    setError("");
    const userMessage = input;
    const newMessages = [...chatMessages, { role: "user", content: userMessage }];
    setChatMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const payload = {
        username: "user", // или подставь имя пользователя, если есть
        name: currentCharacter.name,
        gender: currentCharacter.gender,
        age: String(currentCharacter.age),
        archetype: currentCharacter.archetype,
        style: currentCharacter.style,
        background: currentCharacter.background,
        interests: currentCharacter.interests,
        goal: Array.isArray(currentCharacter.goal) ? currentCharacter.goal : [currentCharacter.goal],
        description: currentCharacter.description,
        messages: newMessages
      };
      const res = await fetch("http://localhost:8000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Ошибка сервера: " + res.status);
      const data = await res.json();
      setChatMessages([...newMessages, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError("Ошибка при получении ответа от сервера.");
      setChatMessages([...chatMessages, { role: "user", content: userMessage }, { role: "assistant", content: "[Ошибка: не удалось получить ответ]" }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem("userChats");
    if (saved) setUserChats(JSON.parse(saved));
  }, []);

  const saveChats = (chats) => {
    setUserChats(chats);
    localStorage.setItem("userChats", JSON.stringify(chats));
  };

  const handleSaveChat = () => {
    if (!currentCharacter) return;
    const chat = {
      character_id: currentCharacter.name,
      character_name: currentCharacter.name,
      color: currentCharacter.color,
      archetype: currentCharacter.archetype,
      style: currentCharacter.style,
      messages: chatMessages
    };
    const updated = userChats.filter(c => c.character_id !== chat.character_id).concat(chat);
    saveChats(updated);
  };

  const handleDeleteChat = (characterId) => {
    const updated = userChats.filter(chat => chat.character_id !== characterId);
    saveChats(updated);
    if (currentCharacter && currentCharacter.name === characterId) {
      setCurrentCharacter(null);
      setChatMessages([]);
      setPage("main");
    }
  };

  const handleSelectChat = (chat) => {
    setCurrentCharacter({
      name: chat.character_name,
      archetype: chat.archetype,
      style: chat.style,
      color: chat.color,
    });
    setChatMessages(chat.messages);
    setPage("chat");
    setChatsOpen(false);
  };

  function getRandomColor() {
    const colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc34a', '#cddc39', '#ffc107', '#ff9800', '#ff5722'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  return (
    <div>
      <div className={`chats-list${chatsOpen ? " active" : ""}`}>
        <div className="chats-header">
          <h2>Мои чаты</h2>
          <button className="close-chats" onClick={() => setChatsOpen(false)}>×</button>
        </div>
        <div>
          {userChats.length === 0 && <div>Нет чатов</div>}
          {userChats.map(chat => (
            <div className="chat-item" key={chat.character_id}>
              <div className="chat-item-info" onClick={() => handleSelectChat(chat)}>
                <div className="chat-item-avatar" style={{ background: chat.color || "#f43f5e" }}>
                  {chat.character_name.charAt(0)}
                </div>
                {chat.character_name}
              </div>
              <button className="delete-chat" onClick={() => handleDeleteChat(chat.character_id)}>×</button>
            </div>
          ))}
        </div>
      </div>

      {/* Главная страница */}
      {page === "main" && (
        <div className="container">
          <div className="main-header" style={{display: "flex", alignItems: "center", justifyContent: "space-between"}}>
            <button className="chats-button" onClick={() => setChatsOpen(true)} style={{marginRight: "auto", marginLeft: 0}}></button>
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              style={{
                position: "fixed",
                right: 32,
                bottom: 32,
                zIndex: 999,
                borderRadius: "50%",
                width: 56,
                height: 56,
                background: theme === "light" ? "#222" : "#fff",
                color: theme === "light" ? "#fff" : "#222",
                border: "none",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                fontSize: 28,
                cursor: "pointer",
                transition: "background 0.2s, color 0.2s"
              }}
              aria-label="Переключить тему"
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
            <a href="https://t.me/AIPers_bot" className="tg-bot-button" target="_blank" rel="noopener noreferrer" style={{marginLeft: "auto"}}>наш tg-бот</a>
          </div>
          <div className="main-title">
            <h1>Фабрика AI-персонажей</h1>
            <p className="description">Это интерактивный конструктор персонажей с искусственным интеллектом. Система позволяет создавать уникальных персонажей с индивидуальными характеристиками.</p>
            <p className="description"><span className="highlight">Готовые персонажи</span> — выбирайте из коллекции шаблонов с разными характерами и стилями общения.</p>
            <p className="description"><span className="highlight">Собственные персонажи</span> — настраивайте все аспекты: от внешности до манеры речи и особенностей поведения.</p>
            <p className="description">Все созданные персонажи сохраняются в системе для последующего взаимодействия.</p>
          </div>
          <div className="button-container">
            <button className="choice-button" onClick={() => showPage("gallery")}>Выбрать готового персонажа</button>
            <button className="choice-button" onClick={() => showPage("creator")}>Создать своего персонажа</button>
          </div>
        </div>
      )}

      {/* Галерея персонажей */}
      {page === "gallery" && (
        <div className="container">
          <div className="header-buttons">
            <div className="left-buttons">
              <button className="back-arrow" onClick={() => showPage("main")}></button>
              <button className="chats-button" onClick={() => setChatsOpen(true)}></button>
            </div>
            <div className="header-title">Галерея персонажей</div>
          </div>
          <div className="page-content">
            {readyCharacters.map((char, idx) => (
              <div className="character-card" key={idx}>
                <h2>{char.name}</h2>
                <p><strong>Характер:</strong> {char.archetype}</p>
                <p><strong>Возраст:</strong> {char.age}</p>
                <p><strong>Описание:</strong> {char.description}</p>
                <button className="choice-button start-chat" style={{ background: char.color }} onClick={() => startReadyChat(char)}>Начать общение</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Создание персонажа */}
      {page === "creator" && (
        <div className="container" style={{ maxWidth: "1200px" }}>
          <div className="header-buttons">
            <div className="left-buttons">
              <button className="back-arrow" onClick={() => showPage("main")}></button>
              <button className="chats-button" onClick={() => setChatsOpen(true)}></button>
            </div>
            <div className="header-title">Создание персонажа</div>
          </div>
          <div className="page-content" style={{ maxWidth: "1100px", margin: "0 auto" }}>
            <div className="form-section">
              <h2>Основная информация</h2>
              <div className="form-group">
                <label>Имя персонажа</label>
                <input type="text" name="name" value={form.name} onChange={handleFormChange} placeholder="Введите имя персонажа" />
              </div>
              <div className="form-group">
                <label>Пол персонажа</label>
                <div className="radio-group">
                  <label className="radio-item">
                    <input type="radio" name="gender" value="female" checked={form.gender === "female"} onChange={handleFormChange} /> Женский
                  </label>
                  <label className="radio-item">
                    <input type="radio" name="gender" value="male" checked={form.gender === "male"} onChange={handleFormChange} /> Мужской
                  </label>
                </div>
              </div>
              <div className="form-group">
                <label>Возраст</label>
                <input type="number" name="age" min="1" max="150" value={form.age} onChange={handleFormChange} placeholder="Введите возраст" />
              </div>
            </div>
            <div className="form-section">
              <h2>Характеристики</h2>
              <div className="form-group">
                <label>Архетип персонажа</label>
                <select name="archetype" value={form.archetype} onChange={handleFormChange}>
                  {archetypes.map(a => <option key={a}>{a}</option>)}
                </select>
                {form.archetype === "Свой вариант" && (
                  <input type="text" name="customArchetype" value={form.customArchetype} onChange={handleFormChange} placeholder="Введите свой вариант архетипа" />
                )}
              </div>
              <div className="form-group">
                <label>Стиль речи</label>
                <select name="style" value={form.style} onChange={handleFormChange}>
                  {styles.map(s => <option key={s}>{s}</option>)}
                </select>
                {form.style === "Свой вариант" && (
                  <input type="text" name="customStyle" value={form.customStyle} onChange={handleFormChange} placeholder="Введите свой вариант стиля" />
                )}
              </div>
            </div>
            <div className="form-section">
              <h2>История и цели</h2>
              <div className="form-group">
                <label>Бэкграунд</label>
                <select name="background" value={form.background} onChange={handleFormChange}>
                  {backgrounds.map(b => <option key={b}>{b}</option>)}
                </select>
                {form.background === "Свой вариант" && (
                  <input type="text" name="customBackground" value={form.customBackground} onChange={handleFormChange} placeholder="Опишите бэкграунд" />
                )}
              </div>
              <div className="form-group">
                <label>Интересы</label>
                <input type="text" name="interests" value={form.interests} onChange={handleFormChange} placeholder="Добавьте интересы персонажа" />
              </div>
              <div className="form-group">
                <label>Цель общения</label>
                <div className="checkbox-group">
                  <label className="checkbox-item">
                    <input type="checkbox" name="goal" value="love" checked={form.goal.includes("love")} onChange={handleFormChange} /> Любовь
                  </label>
                  <label className="checkbox-item">
                    <input type="checkbox" name="goal" value="friendship" checked={form.goal.includes("friendship")} onChange={handleFormChange} /> Дружба
                  </label>
                </div>
              </div>
            </div>
            <div className="form-group">
              <label>Дополнительная информация</label>
              <textarea name="description" rows="4" value={form.description} onChange={handleFormChange} placeholder="Опишите особенности вашего персонажа"></textarea>
            </div>
            {error && <div style={{ color: "red", marginBottom: 8 }}>{error}</div>}
            <button className="submit-button" onClick={createAndChat}>Создать и начать общение</button>
          </div>
        </div>
      )}

      {page === "chat" && currentCharacter && (
        <div className="container" style={{ maxWidth: "1200px" }}>
          <div className="header-buttons">
            <div className="left-buttons">
              <button className="back-arrow" onClick={() => showPage("main")}></button>
              <button className="chats-button" onClick={() => setChatsOpen(true)}></button>
            </div>
            <div className="header-title">{currentCharacter.name}</div>
          </div>
          {/* Приветствие справа от аватарки */}
          <div className="character-info" style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
            <div className="character-avatar" style={{ background: currentCharacter.color, marginRight: 16 }}>
              {currentCharacter.name.charAt(0)}
            </div>
            <div className="message-character" style={{ margin: 0 }}>
              Привет! Я {currentCharacter.name}. Давай пообщаемся!
            </div>
          </div>
          <div className="chat-container" style={{ maxWidth: "1100px", margin: "0 auto" }}>
            <div className="chat-messages" style={{ minHeight: 200 }}>
              {chatMessages.map((m, i) => (
                <div className="message" key={i}>
                  <div className={m.role === "user" ? "message-user" : "message-character"}>{m.content}</div>
                </div>
              ))}
              {loading && <div className="message"><div className="message-character">Собеседник печатает...</div></div>}
            </div>
            {error && <div style={{ color: "red", marginBottom: 8 }}>{error}</div>}
            <div className="chat-input-container">
              <input
                type="text"
                className="chat-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendMessage()}
                disabled={loading}
                placeholder="Напишите сообщение..."
              />
              <button className="send-button" onClick={() => { sendMessage(); handleSaveChat(); }} disabled={loading || !input.trim()}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 2L11 13" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;