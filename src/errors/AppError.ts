export class AppError extends Error {
    public readonly statusCode: number;
    public readonly details?: any;

    constructor(message: string, statusCode = 400, details?: any) {
        super(message);
        this.statusCode = statusCode;
        this.details = details;
        Object.setPrototypeOf(this, AppError.prototype);
    }
}

export class BadRequestError extends AppError {
  constructor(message = "Requisição inválida", details?: any) {
    super(message, 400, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Não autorizado", details?: any) {
    super(message, 401, details);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Acesso proibido", details?: any) {
    super(message, 403, details);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = "Recurso", details?: any) {
    super(`${resource} não encontrado`, 404, details);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflito de dados", details?: any) {
    super(message, 409, details);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Erro de validação", details?: any) {
    super(message, 422, details);
  }
}

export class InternalServerError extends AppError {
  constructor(message = "Erro interno no servidor", details?: any) {
    super(message, 500, details);
  }
}