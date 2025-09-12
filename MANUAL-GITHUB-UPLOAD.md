# 📤 Manual GitHub Upload Guide

Since Git might not be available in your PATH, here are alternative ways to upload your Star Trek project to [https://github.com/TodorBonov/StarTrek.git](https://github.com/TodorBonov/StarTrek.git):

## Option 1: Use the Batch Script (Try First)

```bash
# Double-click this file:
push-to-github.bat
```

## Option 2: GitHub Desktop (Recommended)

1. **Download GitHub Desktop**: [desktop.github.com](https://desktop.github.com)
2. **Install and sign in** with your GitHub account
3. **Clone the repository**:
   - File → Clone Repository
   - URL: `https://github.com/TodorBonov/StarTrek.git`
   - Choose a local folder
4. **Copy all project files** to the cloned folder
5. **Commit and push**:
   - Add commit message: "Add Star Trek Voice-to-SQL application"
   - Click "Commit to main"
   - Click "Push origin"

## Option 3: Manual Web Upload

1. **Go to**: [github.com/TodorBonov/StarTrek](https://github.com/TodorBonov/StarTrek)
2. **Click "uploading an existing file"** (since repo is empty)
3. **Drag and drop** all your project files:
   - `be/` folder
   - `fe/` folder
   - `db_init/` folder
   - `docker-compose.yml`
   - `docker.env`
   - `README.md`
   - `start-project-simple.bat`
4. **Add commit message**: "Add Star Trek Voice-to-SQL application"
5. **Click "Commit changes"**

## Option 4: Install Git and Use Command Line

1. **Download Git**: [git-scm.com/download/win](https://git-scm.com/download/win)
2. **Install Git** with default settings
3. **Open Command Prompt** in your project folder
4. **Run these commands**:
   ```bash
   git init
   git remote add origin https://github.com/TodorBonov/StarTrek.git
   git add .
   git commit -m "Add Star Trek Voice-to-SQL application"
   git branch -M main
   git push -u origin main
   ```

## Option 5: Use VS Code with Git

1. **Open VS Code** in your project folder
2. **Install Git extension** (if not already installed)
3. **Open Source Control** (Ctrl+Shift+G)
4. **Initialize repository** if needed
5. **Stage all files** (click + next to each file)
6. **Commit** with message: "Add Star Trek Voice-to-SQL application"
7. **Push** to origin

## What Files to Upload

Make sure to include all these files and folders:

```
StarTrek/
├── be/                          # Backend Flask application
│   ├── app.py                   # Main Flask app
│   ├── utils.py                 # Utilities and OpenAI integration
│   ├── requirements.txt         # Python dependencies
│   ├── Dockerfile              # Backend container
│   └── uploads/                 # Upload directory
├── fe/                          # Frontend Angular application
│   ├── dist/                    # Built Angular app
│   ├── Dockerfile              # Frontend container
│   └── nginx.conf              # Nginx configuration
├── db_init/                     # Database initialization
│   ├── 001_create_table.sql    # Database schema
│   └── healthcare_dataset.csv  # Sample data
├── docker-compose.yml          # Docker orchestration
├── docker.env                  # Environment variables
├── README.md                   # Project documentation
└── start-project-simple.bat    # Startup script
```

## After Upload

Once your files are on GitHub:

1. **Verify upload**: Visit [github.com/TodorBonov/StarTrek](https://github.com/TodorBonov/StarTrek)
2. **Check all files** are present
3. **Test the repository** by cloning it elsewhere
4. **Set up deployment** if needed (Railway, Render, etc.)

## Troubleshooting

**Git authentication issues?**
- Use GitHub Desktop instead
- Set up SSH keys or personal access tokens
- Use GitHub web interface for manual upload

**Files not uploading?**
- Check file size limits (GitHub has 100MB limit per file)
- Ensure all files are included
- Try uploading in smaller batches

**Repository access issues?**
- Make sure you have write access to TodorBonov/StarTrek
- Check if the repository exists and is accessible
- Verify your GitHub account permissions

## Next Steps

After successfully uploading to GitHub:

1. **Test locally**: Run `start-project-simple.bat` to ensure everything works
2. **Deploy online**: Use Railway, Render, or other cloud platforms
3. **Share the project**: Your repository will be publicly accessible
4. **Collaborate**: Others can now fork and contribute to your project

Your Star Trek Voice-to-SQL application will be available at:
**https://github.com/TodorBonov/StarTrek**
