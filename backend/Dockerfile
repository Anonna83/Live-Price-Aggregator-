FROM mcr.microsoft.com/playwright/python:v1.44.0-jammy

WORKDIR /app

# Install Python deps first (better Docker caching)
COPY requirements.txt .
COPY requirements-test.txt .
RUN pip install --no-cache-dir -r requirements.txt -r requirements-test.txt

# Browser binaries already bundled in this base image — just confirm chromium present
RUN playwright install chromium

# Now copy the rest of the app code
COPY . .

# Scraper/ML modules use bare imports (e.g. "from keywords import ...") assuming
# their own folder is on the path. Add those folders to PYTHONPATH so they
# resolve correctly when run as part of the full app package.
ENV PYTHONPATH="/app/app/scrapers:/app/app/ml:${PYTHONPATH}"

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
