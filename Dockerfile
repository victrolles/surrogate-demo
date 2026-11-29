FROM python:3.13-slim

WORKDIR /app

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

# Installer PyTorch CPU uniquement
RUN pip install --no-cache-dir \
    torch==2.15.0 \
    --index-url https://download.pytorch.org/whl/cpu

# Installer les autres dépendances du projet
COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt \
    && pip check

# Créer un utilisateur non-root
RUN useradd --create-home --uid 10001 appuser

# Copier le backend et les checkpoints
COPY --chown=appuser:appuser server/ ./server/
COPY --chown=appuser:appuser models/ ./models/

USER appuser

EXPOSE 8000

CMD ["python", "-m", "uvicorn", \
     "server.app:app", \
     "--host", "0.0.0.0", \
     "--port", "8000", \
     "--ws-max-size", "4096"]