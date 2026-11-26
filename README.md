# CampusTrack — Student Placement Tracker

A small full-stack DevOps project for tracking student placement progress. It meets the supplied Faculty Internship Program requirements: separate frontend/backend, Dockerfiles, GitHub Actions CI/CD, GHCR images and deployment to AWS EC2.

## Features
- Dashboard cards for total students, placed students, interview candidates and placement rate
- Student directory with search
- Add a student, cycle a student's placement status, and delete a student
- REST API with health endpoint
- In-memory sample data (no database required)
- Docker Compose deployment; Nginx serves the frontend and proxies `/api` to the backend

> **Demo data warning:** records live in backend memory. They reset when the backend container is recreated/restarted. This is intentional for the assignment because a database is not required.

## Technology
- Frontend: HTML, CSS and vanilla JavaScript, served by Nginx
- Backend: Node.js + Express
- Containers: Docker and Docker Compose
- Registry: GitHub Container Registry (GHCR)
- CI/CD: GitHub Actions
- Hosting: AWS EC2 (Ubuntu)

## 1. Run locally with Docker

Install Docker Desktop and enable WSL 2 integration if using Windows + WSL. In the project root:

```bash
docker compose up --build -d
```

Open:
- Frontend: http://localhost
- Backend health through Nginx: http://localhost/api/health
- Students API through Nginx: http://localhost/api/students

Stop:
```bash
docker compose down
```

## 2. Run without Docker (development)

Terminal 1:
```bash
cd backend
npm install
npm start
```
Terminal 2 (serve the frontend with any static web server, for example):
```bash
cd frontend
python3 -m http.server 8080
```
For this non-container method, the frontend's `/api` proxy is not available automatically. Use the Docker Compose method for the integrated demo, or configure a local reverse proxy.

## 3. Push to GitHub

Create an empty public GitHub repository named `student-placement-tracker` (or another name).

From this project root:
```bash
git init
git add .
git commit -m "Initial Student Placement Tracker project"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/student-placement-tracker.git
git push -u origin main
```
Replace `YOUR_GITHUB_USERNAME` with your GitHub username. If `origin` already exists, use `git remote set-url origin https://github.com/YOUR_GITHUB_USERNAME/student-placement-tracker.git`.

## 4. Prepare AWS EC2

1. Launch an Ubuntu 22.04 or 24.04 EC2 instance.
2. Create/use a key pair and download the `.pem` file safely.
3. In the EC2 Security Group, add inbound rules:
   - SSH TCP 22 from **your current public IP** (recommended)
   - HTTP TCP 80 from `0.0.0.0/0`
   - Do not expose backend port 3000 publicly; Nginx proxies API requests internally.
4. Connect:
```bash
chmod 400 your-key.pem
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP
```
5. Install Docker Engine and the Compose plugin on the EC2 host. On Ubuntu, one convenient route is Docker's official installation instructions: https://docs.docker.com/engine/install/ubuntu/
6. Verify:
```bash
docker --version
docker compose version
```
7. Ensure the EC2 login user can run Docker. If you add the user to the `docker` group, log out and reconnect before continuing:
```bash
sudo usermod -aG docker $USER
```

## 5. Configure GitHub Actions secrets

In the GitHub repository, open **Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret | Value |
|---|---|
| `EC2_HOST` | EC2 public IPv4 address or DNS |
| `EC2_USER` | Usually `ubuntu` for Ubuntu EC2 |
| `EC2_SSH_KEY` | Entire private key text for the EC2 key pair, including BEGIN/END lines |

Do not commit the private key, passwords or tokens to the repository. The workflow uses the built-in `GITHUB_TOKEN` to publish packages and authenticate to GHCR.

If GHCR packages are private, ensure the EC2 login can pull them. The workflow logs in using its job token; for private packages, verify package access and token permissions. For a simple evaluator-facing submission, making the GHCR packages public after the first successful publish is convenient.

## 6. Deploy automatically

Push a commit to the `main` branch. GitHub Actions will:
1. Build the backend Docker image.
2. Build the frontend Docker image.
3. Push both images to GHCR.
4. SSH into EC2, log in to GHCR, write the Compose file, pull the images and restart the containers.

Watch **GitHub repository → Actions**. A successful run should show green ticks for all steps.

## 7. Verify deployment

Replace `YOUR_EC2_PUBLIC_IP`:
- Frontend: `http://YOUR_EC2_PUBLIC_IP`
- API health: `http://YOUR_EC2_PUBLIC_IP/api/health`
- Students: `http://YOUR_EC2_PUBLIC_IP/api/students`

On EC2:
```bash
docker ps
docker compose -f ~/placement-tracker/docker-compose.yml logs --tail=100
```

If the site does not load, check EC2 security group HTTP port 80, container status, and:
```bash
docker logs placement-frontend
docker logs placement-backend
```

## 8. Submission checklist

- [ ] Public GitHub repository contains frontend and backend
- [ ] `frontend/Dockerfile` and `backend/Dockerfile` are committed
- [ ] `.github/workflows/ci-cd.yml` is committed
- [ ] GitHub Actions workflow completes successfully
- [ ] Both frontend and backend images are visible in GHCR
- [ ] EC2 deployment is running
- [ ] Frontend loads from EC2 public IP
- [ ] Backend `/api/health` responds
- [ ] Frontend can add, search, update and delete student records
- [ ] No secrets or private keys are committed

## Submission details template

- Project Name: CampusTrack — Student Placement Tracker
- GitHub Repository: `https://github.com/YOUR_GITHUB_USERNAME/student-placement-tracker`
- Frontend URL: `http://YOUR_EC2_PUBLIC_IP`
- Backend API URL: `http://YOUR_EC2_PUBLIC_IP/api/health`
- CI/CD Status: Successful GitHub Actions run (attach run URL)

## Folder structure

```text
student-placement-tracker/
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── docker-compose.yml
├── .gitignore
└── README.md
```
