import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
@Catch()
export class ErrorFilter implements ExceptionFilter {
 private readonly logger = new Logger(ErrorFilter.name);
 catch(error: unknown, host: ArgumentsHost){
  const response = host.switchToHttp().getResponse();
  const status = error instanceof HttpException ? error.getStatus() : 500;
  if(status >= 500) this.logger.error('Request failed');
  response.status(status).json({statusCode:status,message:status>=500?'Internal server error':status===404?'Not found':'Request rejected'});
 }
}
