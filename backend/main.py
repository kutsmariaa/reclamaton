import requests
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from db import SessionLocal, User, Character, ChatHistory
import json
from fastapi import Query

OLLAMA_URL = "http://localhost:11434/api/chat"
OLLAMA_MODEL = "llama3"  # используйте имя вашей модели

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    username: str  # добавь поле пользователя
    character_id: Optional[int] = None  # если выбран существующий персонаж
    # остальные поля для создания нового персонажа:
    name: Optional[str] = None
    gender: Optional[str] = None
    age: Optional[str] = None
    archetype: Optional[str] = None
    style: Optional[str] = None
    background: Optional[str] = None
    interests: Optional[str] = None
    goal: Optional[List[str]] = None
    description: Optional[str] = None
    messages: List[Dict[str, str]]

@app.post("/api/chat")
async def chat(req: ChatRequest, db: Session = Depends(get_db)):
    # 1. Получить или создать пользователя
    user = db.query(User).filter_by(username=req.username).first()
    if not user:
        user = User(username=req.username)
        db.add(user)
        db.commit()
        db.refresh(user)

    # 2. Получить или создать персонажа
    if req.character_id:
        character = db.query(Character).filter_by(id=req.character_id, owner_id=user.id).first()
        if not character:
            raise HTTPException(status_code=404, detail="Character not found")
    else:
        character = Character(
            name=req.name,
            gender=req.gender,
            age=req.age,
            archetype=req.archetype,
            style=req.style,
            background=req.background,
            interests=req.interests,
            goal=",".join(req.goal) if req.goal else "",
            description=req.description,
            owner_id=user.id
        )
        db.add(character)
        db.commit()
        db.refresh(character)

    # 3. Получить или создать историю чата
    chat = db.query(ChatHistory).filter_by(character_id=character.id).first()
    if not chat:
        chat = ChatHistory(character_id=character.id, messages=json.dumps([]))
        db.add(chat)
        db.commit()
        db.refresh(chat)

    # 4. Обновить историю сообщений
    history = json.loads(chat.messages)
    # Добавить новые сообщения (только user/assistant, без приветствия)
    for m in req.messages:
        if m not in history:
            history.append(m)
    chat.messages = json.dumps(history)
    db.commit()

    # 5. Сформировать system_prompt
    system_prompt = (
        f"Ты — {character.name} ({character.archetype}, {character.gender}, {character.age} лет). "
        f"Стиль общения: {character.style}. "
        f"Бэкграунд: {character.background}. "
        f"Интересы: {character.interests}. "
        f"Цели: {character.goal}. "
        f"Особенности: {character.description}. "
        "Веди диалог с пользователем, придерживаясь выбранного архетипа и стиля, Не нужно отвечать очень длинными сообщениями. "
    )
    messages = [{"role": "system", "content": system_prompt}] + history

    payload = {
        "model": OLLAMA_MODEL,
        "messages": messages,
        "stream": False
    }
    response = requests.post(OLLAMA_URL, json=payload)
    response.raise_for_status()
    reply = response.json()["message"]["content"]

    # 6. Добавить ответ ассистента в историю
    history.append({"role": "assistant", "content": reply})
    chat.messages = json.dumps(history)
    db.commit()

    return {"reply": reply, "character_id": character.id}

