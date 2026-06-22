FROM python:3.11-slim

WORKDIR /app

# System deps needed for Playwright browsers to run
RUN apt-get update && apt-get install -y \
    wget \
    gnupg \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Install Python deps first (better Docker caching)
COPY requirements.txt .
COPY requirements-test.txt .
RUN pip install --no-cache-dir -r requirements.txt -r requirements-test.txt

# Install Playwright's browser binaries + their OS-level deps
RUN playwright install --with-deps chromium

# Now copy the rest of the app code
COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
