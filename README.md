# ManaSeva AI (మనసేవ AI
# Your Voice. Your Problem. Our Assistance.
ManaSeva AI is a voice-first, multilingual civic complaint assistant designed to make public service complaint registration easier and more accessible.

It helps citizens report everyday civic problems using their voice instead of navigating complicated online forms.
## The Problem 
Many citizens, especially people in rural areas, older adults, and those uncomfortable with typing or English, face difficulties submitting civic complaints through traditional online systems.

ManaSeva AI aims to reduce this barrier through a simple, conversational voice-based experience.
## Our solution 
ManaSeva AI allows citizens to describe their civic problems naturally. The application identifies relevant complaint details, helps complete the registration form, and generates a tracking ID after the citizen confirms registration.
## Key features 
- Voice-first interaction: Speak naturally to describe civic complaints.
- Multilingual support: Telugu and English interaction.
- Complaint detection: Identifies complaint categories and relevant details from user input.
- Form assistance: Helps populate complaint information.
- Manual address entry: Citizens enter the location of the civic problem.
- Complaint review: Citizens can review details before registration.
- Registration validation: Handles incomplete information before accepting a complaint.
- Tracking ID: Generates a unique ID for registered demo complaints.
- Complaint tracking: Allows users to look up registered complaints.
- Persistent storage: Stores complaint records using SQLite.
 ## Supported complaint categories 
- Water Supply
- Electricity
- Roads
- Drainage
- Garbage and Sanitation
- Streetlights
- Pension
- Ration Card
- Other
## Target users 
Our initial focus is Telugu-speaking citizens in Andhra Pradesh and Telangana, particularly people who find traditional online complaint forms difficult to use.
## Technology stack 
- Backend: Python, FastAPI
- Frontend: HTML, CSS, JavaScript
- Database: SQLite
- Voice: Browser-based Speech Recognition and Speech Synthesis
- Validation: Pydantic
- Deployment configuration: Docker and Docker Compose
## Run locally
### 1.Clone the repository

git clone https://github.com/AaryanBandela07/ManaSeva-AI.git
cd ManaSeva-AI

### 2. Create a virtual environment

python -m venv venv

### 3. Activate it. 
Windows PowerShell:

.\venv\Scripts\Activate.ps1

### 4. Install dependencies. 

pip install -r requirements.txt

### 5. Start the application. 

uvicorn app.main:app --reload
### 6. Open the application. 
Visit:

http://127.0.0.1:8000
## Docker
The repository includes:
- Dockerfile
- docker-compose.yml
- .dockerignore
- .env.example
To run the application using Docker Compose:
```
docker compose up --build
```
Then visit:

http://localhost:8000

Docker execution should be tested in a Docker-enabled environment before treating it as verified.

## Project structure 
ManaSeva-AI/
├── app/
│   ├── main.py
│   └── static/
│       ├── index.html
│       ├── style.css
│       └── script.js
├── data/
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env.example
├── .gitignore
└── requirements.txt
## Important prototype disclaimer 
ManaSeva AI is a working prototype developed for demonstration purposes.

It stores demo complaints locally and generates tracking IDs for those records. It is not currently connected to official government complaint portals and does not submit complaints to government departments.
## Future scope 
- Expand support to additional Indian languages.
- Improve regional accent and mixed-language recognition.
- Integrate with authorized government grievance platforms.
- Add real-time complaint status updates.
- Explore broader accessibility and deployment options.
## Hackathon project 
Built for Bharat – Scaler × Wispr Flow

Team: Tech Titans

Project: ManaSeva AI (మనసేవ AI)
Making civic services more accessible, one voice at a time.
