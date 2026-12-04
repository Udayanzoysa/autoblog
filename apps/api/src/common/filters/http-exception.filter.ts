import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ErrorCode } from '../errors/error-codes';

interface ErrorBody {
  statusCode: number;
  error: string;
  message: string;
  details?: unknown;
}

const DEFAULT_CODE_BY_STATUS: Record<number, string> = {
  400: ErrorCode.VALIDATION_ERROR,
  401: ErrorCode.TOKEN_INVALID,
  403: ErrorCode.FORBIDDEN,
  404: ErrorCode.NOT_FOUND,
  413: ErrorCode.FILE_TOO_LARGE,
  415: ErrorCode.INVALID_FILE_TYPE,
  429: ErrorCode.RATE_LIMITED,
};

/**
 * Produces the structured error shape documented in docs/api/error-codes.md
 * and keeps internal failure details out of client responses (NFR-SEC-010).
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const body = this.buildBody(exception);

    if (body.statusCode >= 500) {
      this.logger.error(
        `${request.method} ${request.url} failed`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response.status(body.statusCode).json(body);
  }

  private buildBody(exception: unknown): ErrorBody {
    if (
      exception instanceof Error &&
      (exception as { type?: string }).type === 'entity.too.large'
    ) {
      return {
        statusCode: 413,
        error: ErrorCode.FILE_TOO_LARGE,
        message: 'Request body exceeds the size limit',
      };
    }

    // Multer size rejections arrive before Nest wraps them as HttpExceptions.
    if (
      exception instanceof Error &&
      exception.name === 'MulterError' &&
      'code' in exception &&
      (exception as { code?: string }).code === 'LIMIT_FILE_SIZE'
    ) {
      return {
        statusCode: 413,
        error: ErrorCode.FILE_TOO_LARGE,
        message: 'File exceeds the upload size limit',
      };
    }

    if (!(exception instanceof HttpException)) {
      return {
        statusCode: 500,
        error: ErrorCode.INTERNAL_ERROR,
        message: 'An unexpected error occurred',
      };
    }

    const statusCode = exception.getStatus();
    const fallbackCode =
      DEFAULT_CODE_BY_STATUS[statusCode] ?? ErrorCode.INTERNAL_ERROR;
    const payload = exception.getResponse();

    if (typeof payload === 'string') {
      return { statusCode, error: fallbackCode, message: payload };
    }

    const record = payload as Record<string, unknown>;

    // Validation errors from ValidationPipe arrive as { message: string[] }
    if (Array.isArray(record.message)) {
      return {
        statusCode,
        error: ErrorCode.VALIDATION_ERROR,
        message: 'Validation failed',
        details: record.message,
      };
    }

    return {
      statusCode,
      error: typeof record.error === 'string' ? record.error : fallbackCode,
      message:
        typeof record.message === 'string' ? record.message : 'Request failed',
      details: record.details,
    };
  }
}
