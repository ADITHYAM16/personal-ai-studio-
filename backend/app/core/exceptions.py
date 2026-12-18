"""Consistent application exceptions and FastAPI error handlers."""
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


class AppException(Exception):
    def __init__(self, message: str, status_code: int = 400, code: str = "bad_request"):
        self.message = message
        self.status_code = status_code
        self.code = code
        super().__init__(message)


class UnauthorizedError(AppException):
    def __init__(self, message: str = "Authentication required or token expired."):
        super().__init__(message=message, status_code=401, code="unauthorized")


class ForbiddenError(AppException):
    def __init__(self, message: str = "You do not have permission to access this resource."):
        super().__init__(message=message, status_code=403, code="forbidden")


class NotFoundError(AppException):
    def __init__(self, message: str = "Requested resource was not found."):
        super().__init__(message=message, status_code=404, code="not_found")


class BadRequestError(AppException):
    def __init__(self, message: str = "Invalid request."):
        super().__init__(message=message, status_code=400, code="bad_request")


class ExternalServiceError(AppException):
    def __init__(self, message: str = "Upstream service error.", status_code: int = 502):
        super().__init__(message=message, status_code=status_code, code="external_service_error")


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppException)
    async def handle_app_exception(_request: Request, exc: AppException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.message, "code": exc.code},
        )
