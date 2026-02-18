# Football Game (Flask + HTML5)

A small single-player browser football game built with Flask and an HTML5 canvas.

Quick start

1. Create and activate a virtualenv:

```bash
python -m venv .venv
.\.venv\Scripts\activate
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Run locally:

```bash
python -m flask run --host=0.0.0.0 --port=8080
```

Docker

```bash
docker build -t football-game:latest .
docker run -p 8080:8080 football-game:latest
```

CI

There is a GitHub Actions workflow in `.github/workflows/ci.yml` that builds the Docker image. Configure DockerHub credentials as repository secrets to push images.

Next steps

- Provide a repository URL and push permissions so I can initialize the repo and push the code.
