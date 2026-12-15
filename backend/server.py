import os
import uuid
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timezone, date as Date, timedelta
from pathlib import Path
from typing import List, Literal

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from pymongo import ASCENDING, DESCENDING, ReturnDocument
from pymongo.errors import DuplicateKeyError
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

try:  # launched as `backend.server` (the default)
    from backend.clerk_auth import clerk_router, require_user
except ModuleNotFoundError:  # launched from inside backend/ as `server`
    from clerk_auth import clerk_router, require_user

client = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = client[os.environ["DB_NAME"]]
logger = logging.getLogger("soul_architect")

MAX_SNR_TASKS = 15
SNR_ARCHIVE_DAYS = 30
HABIT_DURATION_DAYS = 110
NO_ID = {"_id": 0}


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id() -> str:
    return str(uuid.uuid4())


def parse_day(value: str) -> Date:
    try:
        return Date.fromisoformat(value)
    except (TypeError, ValueError):
        raise HTTPException(422, "Date must be YYYY-MM-DD")


def ensure_current_day(value: str) -> Date:
    """The client's local 'today' can differ from UTC by at most one day."""
    day = parse_day(value)
    if abs((day - datetime.now(timezone.utc).date()).days) > 1:
        raise HTTPException(400, "Date must be your current day")
    return day


@asynccontextmanager
async def lifespan(_app: FastAPI):
    await db.users.create_index("user_id", unique=True)
    await db.diary_entries.create_index("id", unique=True)
    await db.diary_entries.create_index([("user_id", ASCENDING), ("date", DESCENDING)])
    await db.custom_questions.create_index([("user_id", ASCENDING), ("createdAt", ASCENDING)])
    await db.snr_logs.create_index([("user_id", ASCENDING), ("date", ASCENDING)], unique=True)
    await db.habits.create_index("id", unique=True)
    await db.habits.create_index(
        "user_id", unique=True, name="one_active_habit",
        partialFilterExpression={"status": "active"},
    )
    await db.habit_logs.create_index([("habit_id", ASCENDING), ("date", ASCENDING)], unique=True)
    yield
    client.close()


app = FastAPI(title="Soul Architect API", lifespan=lifespan)
api = APIRouter(prefix="/api")


@api.get("/")
async def root():
    return {"app": "Soul Architect", "status": "ok"}


# ---------- Profile ----------

class ProfileIn(BaseModel):
    displayName: str = Field(default="", max_length=120)
    email: str = Field(default="", max_length=200)
    phone: str = Field(default="", max_length=40)


@api.post("/profile/sync")
async def sync_profile(body: ProfileIn, user: dict = Depends(require_user)):
    return await db.users.find_one_and_update(
        {"user_id": user["user_id"]},
        {"$set": body.model_dump(), "$setOnInsert": {"user_id": user["user_id"], "createdAt": now_iso()}},
        upsert=True, projection=NO_ID, return_document=ReturnDocument.AFTER,
    )


class OnboardingIn(BaseModel):
    status: Literal["completed", "skipped", "declined"]


@api.post("/profile/onboarding")
async def set_onboarding(body: OnboardingIn, user: dict = Depends(require_user)):
    uid = user["user_id"]
    await db.users.update_one(
        {"user_id": uid},
        {"$set": {"onboardingStatus": body.status, "onboardingAt": now_iso()},
         "$setOnInsert": {"user_id": uid, "createdAt": now_iso()}},
        upsert=True,
    )
    return {"onboardingStatus": body.status}


@api.get("/profile")
async def get_profile(user: dict = Depends(require_user)):
    uid = user["user_id"]
    profile = await db.users.find_one({"user_id": uid}, NO_ID)
    if not profile:
        raise HTTPException(404, "Profile not found")
    profile["stats"] = {
        "diaryEntries": await db.diary_entries.count_documents({"user_id": uid}),
        "snrDays": await db.snr_logs.count_documents({"user_id": uid}),
        "habitsCompleted": await db.habits.count_documents({"user_id": uid, "status": "completed"}),
    }
    return profile


# ---------- Diary ----------

class Answer(BaseModel):
    questionId: str = Field(min_length=1, max_length=100)
    questionText: str = Field(min_length=1, max_length=500)
    answerText: str = Field(default="", max_length=20000)
    isCustomQuestion: bool = False


class DiaryContent(BaseModel):
    title: str = Field(default="", max_length=200)
    content: str = Field(default="", max_length=50000)
    answers: List[Answer] = []


class DiaryEntryIn(DiaryContent):
    date: str
    type: Literal["free", "question"]


class CustomQuestionIn(BaseModel):
    text: str = Field(min_length=1, max_length=300)


def clean_diary_content(entry_type: str, body: DiaryContent) -> dict:
    if entry_type == "free":
        title, content = body.title.strip(), body.content.strip()
        if not (title or content):
            raise HTTPException(400, "Write a title or some text before saving")
        return {"title": title, "content": body.content, "answers": []}
    answers = [a.model_dump() for a in body.answers if a.answerText.strip()]
    if not answers:
        raise HTTPException(400, "Answer at least one question before saving")
    return {"title": "", "content": "", "answers": answers}


@api.get("/diary/entries")
async def list_diary_entries(user: dict = Depends(require_user)):
    cursor = db.diary_entries.find({"user_id": user["user_id"]}, {**NO_ID, "user_id": 0})
    return await cursor.sort([("date", DESCENDING), ("createdAt", DESCENDING)]).to_list(2000)


@api.get("/diary/entries/{entry_id}")
async def get_diary_entry(entry_id: str, user: dict = Depends(require_user)):
    entry = await db.diary_entries.find_one({"id": entry_id, "user_id": user["user_id"]}, {**NO_ID, "user_id": 0})
    if not entry:
        raise HTTPException(404, "Entry not found")
    return entry


@api.post("/diary/entries", status_code=201)
async def create_diary_entry(body: DiaryEntryIn, user: dict = Depends(require_user)):
    ensure_current_day(body.date)
    stamp = now_iso()
    entry = {
        "id": new_id(), "date": body.date, "type": body.type,
        **clean_diary_content(body.type, body), "createdAt": stamp, "updatedAt": stamp,
    }
    await db.diary_entries.insert_one({**entry, "user_id": user["user_id"]})
    return entry


@api.put("/diary/entries/{entry_id}")
async def update_diary_entry(entry_id: str, body: DiaryContent, user: dict = Depends(require_user)):
    query = {"id": entry_id, "user_id": user["user_id"]}
    existing = await db.diary_entries.find_one(query, {"type": 1})
    if not existing:
        raise HTTPException(404, "Entry not found")
    update = {**clean_diary_content(existing["type"], body), "updatedAt": now_iso()}
    return await db.diary_entries.find_one_and_update(
        query, {"$set": update}, projection={**NO_ID, "user_id": 0}, return_document=ReturnDocument.AFTER,
    )


@api.get("/diary/custom-questions")
async def list_custom_questions(user: dict = Depends(require_user)):
    cursor = db.custom_questions.find({"user_id": user["user_id"]}, {**NO_ID, "user_id": 0})
    return await cursor.sort("createdAt", ASCENDING).to_list(500)


@api.post("/diary/custom-questions", status_code=201)
async def create_custom_question(body: CustomQuestionIn, user: dict = Depends(require_user)):
    text = body.text.strip()
    if not text:
        raise HTTPException(400, "Question cannot be empty")
    question = {"id": new_id(), "text": text, "createdAt": now_iso()}
    await db.custom_questions.insert_one({**question, "user_id": user["user_id"]})
    return question


# ---------- SNR ----------

class SNRCreate(BaseModel):
    date: str
    tasks: List[str]


class SignalIn(BaseModel):
    signalTaskIds: List[str]


class CompletionIn(BaseModel):
    isCompleted: bool


SNR_PROJECTION = {**NO_ID, "user_id": 0}


async def find_snr_log(uid: str, day: str) -> dict:
    log = await db.snr_logs.find_one({"user_id": uid, "date": day}, SNR_PROJECTION)
    if not log:
        raise HTTPException(404, "No SNR log for this day")
    return log


@api.get("/snr/logs/{day}")
async def get_snr_log(day: str, user: dict = Depends(require_user)):
    parse_day(day)
    return {"log": await db.snr_logs.find_one({"user_id": user["user_id"], "date": day}, SNR_PROJECTION)}


@api.post("/snr/logs", status_code=201)
async def create_snr_log(body: SNRCreate, user: dict = Depends(require_user)):
    ensure_current_day(body.date)
    texts = [t.strip() for t in body.tasks if t.strip()]
    if not texts:
        raise HTTPException(400, "Add at least one task")
    if len(texts) > MAX_SNR_TASKS:
        raise HTTPException(400, f"A day can hold at most {MAX_SNR_TASKS} tasks")
    if any(len(t) > 200 for t in texts):
        raise HTTPException(400, "Each task must be 200 characters or fewer")
    stamp = now_iso()
    log = {
        "date": body.date,
        "tasks": [{"taskId": new_id(), "text": t, "isSignal": False, "isCompleted": False} for t in texts],
        "taskListFrozenAt": stamp, "signalFrozenAt": None,
        "signalCount": 0, "totalCount": len(texts), "noisePercentage": 100.0, "submittedAt": None,
    }
    try:
        await db.snr_logs.insert_one({**log, "user_id": user["user_id"]})
    except DuplicateKeyError:
        raise HTTPException(409, "Today's task list is already locked")
    return log


@api.post("/snr/logs/{day}/signal")
async def freeze_signal(day: str, body: SignalIn, user: dict = Depends(require_user)):
    log = await find_snr_log(user["user_id"], day)
    if log["signalFrozenAt"]:
        raise HTTPException(409, "Signal selection is already locked")
    task_ids = {t["taskId"] for t in log["tasks"]}
    chosen = set(body.signalTaskIds)
    if not chosen:
        raise HTTPException(400, "Mark at least one task as signal")
    if not chosen <= task_ids:
        raise HTTPException(400, "Unknown task in signal selection")
    tasks = [{**t, "isSignal": t["taskId"] in chosen} for t in log["tasks"]]
    total, signal = len(tasks), len(chosen)
    stamp = now_iso()
    updated = await db.snr_logs.find_one_and_update(
        {"user_id": user["user_id"], "date": day, "signalFrozenAt": None},
        {"$set": {
            "tasks": tasks, "signalCount": signal, "totalCount": total,
            "noisePercentage": round((total - signal) / total * 100, 2),
            "signalFrozenAt": stamp, "submittedAt": stamp,
        }},
        projection=SNR_PROJECTION, return_document=ReturnDocument.AFTER,
    )
    if not updated:
        raise HTTPException(409, "Signal selection is already locked")
    return updated


@api.patch("/snr/logs/{day}/tasks/{task_id}")
async def set_task_completion(day: str, task_id: str, body: CompletionIn, user: dict = Depends(require_user)):
    ensure_current_day(day)
    log = await find_snr_log(user["user_id"], day)
    if not log["signalFrozenAt"]:
        raise HTTPException(409, "Confirm your signal tasks first")
    updated = await db.snr_logs.find_one_and_update(
        {"user_id": user["user_id"], "date": day, "tasks.taskId": task_id},
        {"$set": {"tasks.$.isCompleted": body.isCompleted}},
        projection=SNR_PROJECTION, return_document=ReturnDocument.AFTER,
    )
    if not updated:
        raise HTTPException(404, "Task not found")
    return updated


@api.get("/snr/archive")
async def snr_archive(user: dict = Depends(require_user)):
    since = (datetime.now(timezone.utc).date() - timedelta(days=SNR_ARCHIVE_DAYS)).isoformat()
    cursor = db.snr_logs.find({"user_id": user["user_id"], "date": {"$gte": since}}, SNR_PROJECTION)
    return await cursor.sort("date", DESCENDING).to_list(SNR_ARCHIVE_DAYS + 2)


# ---------- Habit ----------

class ToleranceRange(BaseModel):
    description: str = Field(min_length=1, max_length=300)
    thresholdValue: float = Field(gt=0)
    unit: str = Field(min_length=1, max_length=40)


class HabitCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    startDate: str
    toleranceRange: ToleranceRange
    makeupActions: List[str]


class HabitLogIn(BaseModel):
    date: str
    status: Literal["done", "missed"]


class MakeupIn(BaseModel):
    today: str
    missedDate: str
    action: str


HABIT_PROJECTION = {**NO_ID, "user_id": 0}


def habit_day_index(habit: dict, day: Date) -> int:
    return (day - Date.fromisoformat(habit["startDate"])).days


async def get_active_habit(uid: str, habit_id: str) -> dict:
    habit = await db.habits.find_one({"id": habit_id, "user_id": uid}, HABIT_PROJECTION)
    if not habit:
        raise HTTPException(404, "Habit not found")
    if habit["status"] != "active":
        raise HTTPException(409, "This commitment is already completed")
    return habit


async def complete_habit(habit_id: str):
    await db.habits.update_one({"id": habit_id}, {"$set": {"status": "completed", "completedAt": now_iso()}})


async def habit_logs(habit_id: str) -> list:
    cursor = db.habit_logs.find({"habit_id": habit_id}, {**NO_ID, "user_id": 0, "habit_id": 0})
    return await cursor.sort("date", ASCENDING).to_list(HABIT_DURATION_DAYS + 5)


@api.get("/habit")
async def get_habit_state(today: str, user: dict = Depends(require_user)):
    uid = user["user_id"]
    day = ensure_current_day(today)
    active = await db.habits.find_one({"user_id": uid, "status": "active"}, HABIT_PROJECTION)
    if active and habit_day_index(active, day) >= HABIT_DURATION_DAYS:
        await complete_habit(active["id"])
        active = None
    completed = await db.habits.find({"user_id": uid, "status": "completed"}, HABIT_PROJECTION) \
        .sort("createdAt", DESCENDING).to_list(100)
    history = []
    for habit in completed:
        logs = await habit_logs(habit["id"])
        done = sum(1 for log in logs if log["status"] == "done")
        made_up = sum(1 for log in logs if log["status"] == "madeUp")
        history.append({**habit, "doneCount": done, "madeUpCount": made_up,
                        "missedCount": HABIT_DURATION_DAYS - done - made_up})
    return {
        "active": active,
        "logs": await habit_logs(active["id"]) if active else [],
        "history": history,
    }


@api.post("/habit", status_code=201)
async def create_habit(body: HabitCreate, user: dict = Depends(require_user)):
    ensure_current_day(body.startDate)
    actions = [a.strip() for a in body.makeupActions if a.strip()]
    if not actions:
        raise HTTPException(400, "Add at least one makeup action")
    if len(actions) > 10 or any(len(a) > 200 for a in actions):
        raise HTTPException(400, "Up to 10 makeup actions, 200 characters each")
    tolerance = body.toleranceRange.model_dump()
    tolerance["description"] = tolerance["description"].strip()
    tolerance["unit"] = tolerance["unit"].strip()
    habit = {
        "id": new_id(), "name": body.name.strip(), "startDate": body.startDate,
        "durationDays": HABIT_DURATION_DAYS, "toleranceRange": tolerance,
        "makeupActions": actions, "status": "active", "createdAt": now_iso(),
    }
    if not habit["name"] or not tolerance["description"] or not tolerance["unit"]:
        raise HTTPException(400, "Fill in the habit name and tolerance range")
    try:
        await db.habits.insert_one({**habit, "user_id": user["user_id"]})
    except DuplicateKeyError:
        raise HTTPException(409, "You already have an active habit")
    return habit


@api.post("/habit/{habit_id}/logs")
async def log_habit_day(habit_id: str, body: HabitLogIn, user: dict = Depends(require_user)):
    uid = user["user_id"]
    habit = await get_active_habit(uid, habit_id)
    day = ensure_current_day(body.date)
    index = habit_day_index(habit, day)
    if not 0 <= index < HABIT_DURATION_DAYS:
        raise HTTPException(400, "This day is outside your 110-day commitment")
    existing = await db.habit_logs.find_one({"habit_id": habit_id, "date": body.date})
    if existing and existing["status"] == "madeUp":
        raise HTTPException(409, "This day was already recovered")
    log = {
        "status": body.status, "metRange": body.status == "done",
        "makeupActionTaken": None, "loggedAt": now_iso(),
    }
    await db.habit_logs.update_one(
        {"habit_id": habit_id, "date": body.date},
        {"$set": log, "$setOnInsert": {"user_id": uid}}, upsert=True,
    )
    if index == HABIT_DURATION_DAYS - 1:
        await complete_habit(habit_id)
    return {"date": body.date, **log}


@api.post("/habit/{habit_id}/makeup")
async def make_up_day(habit_id: str, body: MakeupIn, user: dict = Depends(require_user)):
    uid = user["user_id"]
    habit = await get_active_habit(uid, habit_id)
    today = ensure_current_day(body.today)
    missed = parse_day(body.missedDate)
    if missed != today - timedelta(days=1):
        raise HTTPException(400, "Only yesterday's missed day can be made up")
    if habit_day_index(habit, missed) < 0:
        raise HTTPException(400, "This day is before your commitment started")
    if body.action not in habit["makeupActions"]:
        raise HTTPException(400, "Choose one of your preset makeup actions")
    existing = await db.habit_logs.find_one({"habit_id": habit_id, "date": body.missedDate})
    if existing and existing["status"] != "missed":
        raise HTTPException(409, "That day doesn't need a makeup")
    log = {"status": "madeUp", "metRange": False, "makeupActionTaken": body.action, "loggedAt": now_iso()}
    await db.habit_logs.update_one(
        {"habit_id": habit_id, "date": body.missedDate},
        {"$set": log, "$setOnInsert": {"user_id": uid}}, upsert=True,
    )
    return {"date": body.missedDate, **log}


app.include_router(api)
app.include_router(clerk_router)  # /api/clerk/config and /api/__clerk/*

app.add_middleware(
    CORSMiddleware,
    allow_credentials=False,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
