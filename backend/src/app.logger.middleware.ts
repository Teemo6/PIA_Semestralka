import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class AppLoggerMiddleware implements NestMiddleware {
  private logger: Logger = new Logger('HTTP');

  /**
   * Write every API request to logger
   * @param req express Request
   * @param res express Response
   * @param next express NextFunction
   */
  use(req: Request, res: Response, next: NextFunction): void {
    // this.logger.debug(req.headers);
    // this.logger.debug(req.body);
    res.on('finish', (): void => {
      this.logger.log(`${req.ip} - ${req.method} ${req.originalUrl} - status ${res.statusCode}`);
    });
    next();
  }
}
