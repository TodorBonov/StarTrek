# 🚀 Star Trek Voice-to-SQL Application

A modern web application that converts voice commands to SQL queries and executes them against a healthcare database.

## 🏗️ Architecture

- **Frontend**: Angular application served via Nginx
- **Backend**: Flask API with speech recognition
- **Database**: PostgreSQL with healthcare dataset
- **Containerization**: Docker with docker-compose

## 🚀 Quick Start

### Prerequisites
- Docker Desktop installed and running
- Windows 10/11 or PowerShell

### One-Command Startup
```bash
# Double-click this file:
start-project-simple.bat
```

The script will:
1. ✅ Check Docker installation
2. 🔨 Build all containers
3. 🚀 Start all services
4. 🌐 Open your browser to http://localhost:8080

## 🌐 Access URLs

- **Frontend**: http://localhost:8080
- **Backend API**: http://localhost:5000
- **Database**: localhost:5432

## 🎯 Features

- **Voice Recognition**: Speak natural language queries
- **SQL Generation**: AI-powered SQL query generation
- **Healthcare Data**: Sample dataset for testing
- **Real-time Results**: Instant query execution and display

## 🛠️ Development

### Project Structure
```
StarTrek/
├── start-project-simple.bat    # Main startup script
├── docker-compose.yml          # Service orchestration
├── docker.env                  # Environment variables
├── be/                        # Backend (Flask)
│   ├── app.py                 # Main application
│   ├── utils.py               # Utilities & OpenAI integration
│   ├── requirements.txt       # Python dependencies
│   └── Dockerfile            # Backend container
├── fe/                        # Frontend (Angular)
│   ├── dist/                  # Built application
│   ├── nginx.conf            # Web server config
│   └── Dockerfile            # Frontend container
└── db_init/                   # Database initialization
    ├── 001_create_table.sql  # Schema setup
    └── healthcare_dataset.csv # Sample data
```

### Useful Commands
```bash
# View running services
docker-compose ps

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Restart services
docker-compose restart

# Rebuild and restart
docker-compose up --build -d
```

## 🔧 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Check what's using the ports
   netstat -ano | findstr :8080
   netstat -ano | findstr :5000
   ```

2. **Docker Issues**
   ```bash
   # Clean up Docker
   docker system prune -a
   docker volume prune
   ```

3. **Service Won't Start**
   ```bash
   # Check container logs
   docker-compose logs backend
   docker-compose logs frontend
   ```

### Health Checks
- Backend health: http://localhost:5000/health
- Frontend health: http://localhost:8080/health

## 📊 Database Schema

The application uses a `lab` schema with a `healthcare_dataset` table containing:
- Patient information (name, age, gender)
- Medical conditions and treatments
- Hospital and insurance data
- Billing and admission details

## 🔐 Environment Variables

Key configuration in `docker.env`:
- Database connection string
- OpenAI API key (for SQL generation)
- Flask configuration
- Upload limits

## 🎤 Voice Recognition

The backend supports multiple audio formats:
- WAV, MP3, M4A, AAC, OGG, WebM, Opus
- Automatic format conversion
- Google Speech Recognition API
- Noise reduction and echo cancellation

## 🚀 Production Considerations

- Use production WSGI server (Gunicorn) instead of Flask dev server
- Implement proper secrets management
- Add rate limiting and CORS policies
- Set up monitoring and logging
- Use production database with proper backups

## 📝 License

This project is for educational and demonstration purposes.

---

**Ready to explore?** Run `start-project-simple.bat` and ask the computer anything about healthcare data! 🖥️✨
