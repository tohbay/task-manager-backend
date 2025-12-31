import {
  NestInterceptor,
  ExecutionContext,
  Injectable,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { instanceToPlain } from 'class-transformer';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  private logger = new Logger('TransformInterceptor', { timestamp: true });

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      // Transform successful responses
      map((data) => instanceToPlain(data)),
      // Handle errors
      catchError((error) => {
        // Log the error (optional)
        this.logger.error('Error in request', error.stack, {
          timestamp: true,
        });
        
        // Re-throw the error to be handled by Nest's exception filters
        return throwError(() => error);
      }),
    );
  }
}