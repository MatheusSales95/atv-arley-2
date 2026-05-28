import { Response } from "express";

export abstract class BaseView {
  public static success<T>(res: Response, data: T, status = 200): void {
    res.status(status).json(data);
  }

  public static error(res: Response, message: string, status: number): void {
    res.status(status).json({ erro: message });
  }

  public static message(res: Response, message: string, status = 200): void {
    res.status(status).json({ mensagem: message });
  }
}
