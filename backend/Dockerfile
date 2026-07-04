# Multi-stage build to keep the final image small.
FROM python:3.13-slim-trixie AS python_builder

ENV UV_VERSION=0.10.0
ENV UV_PYTHON_DOWNLOADS=never
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONBUFFERED=1
ENV PIP_NO_CACHE_DIR=1
ENV UV_PROJECT_ENVIRONMENT=/opt/venv

WORKDIR /src

RUN pip install "uv==${UV_VERSION}"

COPY pyproject.toml ./
RUN uv sync --no-default-groups --no-install-project

COPY src src
RUN uv sync --no-default-groups --no-editable

## Final image
FROM python:3.13-slim-trixie

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONBUFFERED=1
ENV UV_PROJECT_ENVIRONMENT=/opt/venv

RUN groupadd -r user && useradd -r -g user -s /sbin/nologin -c "Container image user" user

WORKDIR /app

COPY --from=python_builder ${UV_PROJECT_ENVIRONMENT} ${UV_PROJECT_ENVIRONMENT}
ENV PATH="${UV_PROJECT_ENVIRONMENT}/bin:${PATH}"

USER user

EXPOSE 8000

ENTRYPOINT ["uvicorn", "ai_backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
