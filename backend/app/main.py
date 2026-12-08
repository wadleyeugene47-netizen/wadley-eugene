import os, sqlite3, jwt, smtplib
from datetime import datetime, timedelta, timezone
from pathlib import Path
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from passlib.context import CryptContext
from pydantic import BaseModel
from dotenv import load_dotenv
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas

load_dotenv()
BASE = Path(__file__).resolve().parents[1]
DB = BASE / "website.db"
UPLOADS = BASE / "uploads"
UPLOADS.mkdir(exist_ok=True)
JWT_SECRET = os.getenv("JWT_SECRET", "development-secret-change-me")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin")
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "wadley")
pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
app = FastAPI(title="Wadley Eugene Personal Website API")
allowed_origins = ["http://localhost:5173", "https://wadleyeugene47-netizen.github.io"]
extra_origins = os.getenv("ALLOWED_ORIGINS", "")
allowed_origins.extend(origin.strip() for origin in extra_origins.split(",") if origin.strip())
app.add_middleware(CORSMiddleware, allow_origins=allowed_origins, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

def conn():
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row
    return c

def init_db():
    c = conn()
    c.executescript("""
    CREATE TABLE IF NOT EXISTS profile (id INTEGER PRIMARY KEY, name TEXT, title TEXT, biography TEXT, profile_image TEXT);
    CREATE TABLE IF NOT EXISTS projects (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, description TEXT, status TEXT, github_url TEXT, image TEXT);
    CREATE TABLE IF NOT EXISTS gallery (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, caption TEXT, category TEXT, filename TEXT, media_type TEXT);
    CREATE TABLE IF NOT EXISTS resume (id INTEGER PRIMARY KEY AUTOINCREMENT, filename TEXT, updated_at TEXT);
    CREATE TABLE IF NOT EXISTS loans (
      id INTEGER PRIMARY KEY AUTOINCREMENT, lender_name TEXT, lender_address TEXT, lender_contact TEXT,
      borrower_name TEXT, borrower_address TEXT, borrower_phone TEXT, borrower_email TEXT,
      principal REAL, borrowed_date TEXT, due_date TEXT, payment_method TEXT, additional_terms TEXT,
      governing_state TEXT, late_fee_enabled INTEGER DEFAULT 0, late_fee REAL DEFAULT 0,
      grace_period INTEGER DEFAULT 0, status TEXT DEFAULT 'Draft', signed_pdf TEXT,
      created_at TEXT, updated_at TEXT
    );
    CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY AUTOINCREMENT, loan_id INTEGER, amount REAL, payment_date TEXT, note TEXT);
    CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, action TEXT, details TEXT, created_at TEXT);
    """)
    c.execute("INSERT OR IGNORE INTO profile(id,name,title,biography) VALUES(1,'Wadley Eugene','Software Developer','I am passionate about technology, programming, creativity, and building things that can make a difference.')")
    c.commit(); c.close()

init_db()

def admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=["HS256"])
        if payload.get("sub") != ADMIN_USERNAME: raise HTTPException(401, "Invalid administrator")
        return payload
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired session")

class Login(BaseModel):
    username: str
    password: str

class Profile(BaseModel):
    name: str
    title: str
    biography: str

class Loan(BaseModel):
    lender_name: str
    lender_address: str = ""
    lender_contact: str = ""
    borrower_name: str
    borrower_address: str = ""
    borrower_phone: str = ""
    borrower_email: str = ""
    principal: float
    borrowed_date: str
    due_date: str
    payment_method: str = ""
    additional_terms: str = ""
    governing_state: str = ""
    late_fee_enabled: bool = False
    late_fee: float = 0
    grace_period: int = 0

class Payment(BaseModel):
    amount: float
    payment_date: str
    note: str = ""

class GalleryItem(BaseModel):
    title: str
    caption: str = ""
    category: str = "Lifestyle"

@app.get("/api/health")
def health(): return {"status":"ok"}

@app.get("/api/profile")
def profile():
    c=conn(); row=c.execute("SELECT * FROM profile WHERE id=1").fetchone(); c.close()
    return dict(row)

@app.put("/api/admin/profile")
def update_profile(data: Profile, _: dict = Depends(admin)):
    c=conn(); c.execute("UPDATE profile SET name=?,title=?,biography=? WHERE id=1",(data.name,data.title,data.biography)); c.commit(); c.close()
    return {"ok":True}

@app.post("/api/admin/login")
def login(data: Login):
    if data.username != ADMIN_USERNAME or data.password != ADMIN_PASSWORD:
        raise HTTPException(401,"Incorrect credentials")
    token=jwt.encode({"sub":data.username,"exp":datetime.now(timezone.utc)+timedelta(hours=8)},JWT_SECRET,algorithm="HS256")
    return {"token":token}

@app.post("/api/admin/upload")
def upload(file: UploadFile = File(...), _: dict = Depends(admin)):
    safe_name = os.path.basename(file.filename or "upload")
    dest=UPLOADS/safe_name
    with dest.open("wb") as f: f.write(file.file.read())
    return {"filename":safe_name,"url":f"/api/admin/files/{safe_name}"}

@app.get("/api/admin/files/{filename}")
def private_file(filename: str, _: dict = Depends(admin)):
    path=UPLOADS/os.path.basename(filename)
    if not path.exists(): raise HTTPException(404,"File not found")
    return FileResponse(path)

@app.post("/api/admin/loans")
def create_loan(data: Loan, _: dict = Depends(admin)):
    if data.principal < 0: raise HTTPException(422,"Principal cannot be negative")
    if data.late_fee_enabled and data.late_fee < 0: raise HTTPException(422,"Late fee cannot be negative")
    values=list(data.model_dump().values())
    now=datetime.now(timezone.utc).isoformat()
    c=conn(); cur=c.execute("""INSERT INTO loans(lender_name,lender_address,lender_contact,borrower_name,borrower_address,borrower_phone,borrower_email,principal,borrowed_date,due_date,payment_method,additional_terms,governing_state,late_fee_enabled,late_fee,grace_period,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",(*values[:16],'Draft',now,now)); c.commit(); loan_id=cur.lastrowid; c.close()
    return {"id":loan_id,"status":"Draft"}

@app.get("/api/admin/loans")
def list_loans(_: dict = Depends(admin)):
    c=conn(); rows=c.execute("SELECT * FROM loans ORDER BY id DESC").fetchall(); c.close()
    return [dict(r) for r in rows]

@app.get("/api/admin/loans/{loan_id}")
def get_loan(loan_id:int, _: dict = Depends(admin)):
    c=conn(); row=c.execute("SELECT * FROM loans WHERE id=?",(loan_id,)).fetchone(); c.close()
    if not row: raise HTTPException(404,"Loan not found")
    return dict(row)

@app.get("/api/admin/loans/{loan_id}/pdf")
def loan_pdf(loan_id: int, _: dict = Depends(admin)):
    c=conn(); row=c.execute("SELECT * FROM loans WHERE id=?",(loan_id,)).fetchone(); c.close()
    if not row: raise HTTPException(404,"Loan not found")
    path=UPLOADS/f"loan-{loan_id}.pdf"
    pdf=canvas.Canvas(str(path),pagesize=letter)
    width,height=letter
    y=height-72
    pdf.setTitle(f"Loan Agreement - {row['borrower_name']}")
    pdf.setFont("Helvetica-Bold",18); pdf.drawCentredString(width/2,y,"PERSONAL LOAN AGREEMENT"); y-=45
    pdf.setFont("Helvetica",11)
    lines=[
      f"Agreement date: {row['created_at'][:10]}", f"Lender: {row['lender_name']}", f"Lender contact: {row['lender_contact']}",
      f"Borrower: {row['borrower_name']}", f"Borrower contact: {row['borrower_phone']} | {row['borrower_email']}",
      f"Principal amount: ${row['principal']:,.2f}", f"Borrowed date: {row['borrowed_date']}", f"Payment deadline: {row['due_date']}",
      f"Payment method: {row['payment_method']}", f"Governing state: {row['governing_state'] or 'Not specified'}",
    ]
    if row['late_fee_enabled']:
      lines.append(f"Disclosed late fee: ${row['late_fee']:,.2f} after a {row['grace_period']}-day grace period, only if lawful.")
    else:
      lines.append("Late fee: Disabled.")
    lines.append("Legal review: This agreement template should be reviewed by qualified legal counsel before use.")
    for line in lines:
      pdf.drawString(72,y,line); y-=24
    y-=20
    pdf.line(72,y,260,y); pdf.drawString(72,y-18,"Lender signature / date")
    pdf.line(340,y,528,y); pdf.drawString(340,y-18,"Borrower signature / date")
    pdf.showPage(); pdf.save()
    c=conn(); c.execute("INSERT INTO audit_log(action,details,created_at) VALUES(?,?,?)",("PDF generated",f"loan:{loan_id}",datetime.now(timezone.utc).isoformat())); c.commit(); c.close()
    return FileResponse(path,filename=f"loan-agreement-{loan_id}.pdf",media_type="application/pdf")

@app.post("/api/admin/loans/{loan_id}/payments")
def record_payment(loan_id:int, data:Payment, _:dict=Depends(admin)):
    if data.amount <= 0: raise HTTPException(422,"Payment must be positive")
    c=conn()
    if not c.execute("SELECT id FROM loans WHERE id=?",(loan_id,)).fetchone(): c.close(); raise HTTPException(404,"Loan not found")
    c.execute("INSERT INTO payments(loan_id,amount,payment_date,note) VALUES(?,?,?,?)",(loan_id,data.amount,data.payment_date,data.note))
    c.commit(); c.close(); return {"ok":True}

@app.get("/api/admin/loans/{loan_id}/payments")
def payment_history(loan_id:int, _:dict=Depends(admin)):
    c=conn(); rows=c.execute("SELECT * FROM payments WHERE loan_id=? ORDER BY payment_date DESC",(loan_id,)).fetchall(); c.close()
    return [dict(r) for r in rows]

@app.get("/api/gallery")
def public_gallery():
    c=conn(); rows=c.execute("SELECT id,title,caption,category,filename,media_type FROM gallery ORDER BY id DESC").fetchall(); c.close()
    return [dict(r) for r in rows]

@app.get("/api/media/{filename}")
def media_file(filename: str):
    path=UPLOADS/os.path.basename(filename)
    if not path.exists(): raise HTTPException(404,"Media not found")
    return FileResponse(path)

@app.post("/api/admin/gallery")
def create_gallery_item(title:str, category:str="Lifestyle", caption:str="", file:UploadFile=File(...), _:dict=Depends(admin)):
    safe_name=f"{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}-{os.path.basename(file.filename or 'photo')}"
    dest=UPLOADS/safe_name
    with dest.open("wb") as f: f.write(file.file.read())
    media_type=file.content_type or "image"
    c=conn(); cur=c.execute("INSERT INTO gallery(title,caption,category,filename,media_type) VALUES(?,?,?,?,?)",(title,caption,category,safe_name,media_type)); c.commit(); item_id=cur.lastrowid; c.close()
    return {"id":item_id,"filename":safe_name,"url":f"/api/admin/files/{safe_name}"}

@app.delete("/api/admin/gallery/{item_id}")
def delete_gallery_item(item_id:int, _:dict=Depends(admin)):
    c=conn(); row=c.execute("SELECT filename FROM gallery WHERE id=?",(item_id,)).fetchone()
    if not row: c.close(); raise HTTPException(404,"Gallery item not found")
    c.execute("DELETE FROM gallery WHERE id=?",(item_id,)); c.commit(); c.close()
    path=UPLOADS/os.path.basename(row['filename'])
    if path.exists(): path.unlink()
    return {"ok":True}
