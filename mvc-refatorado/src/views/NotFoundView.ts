import { Response } from "express";
import { BaseView } from "./BaseView";

export class NotFoundView extends BaseView {
  public static render(res: Response): void {
    BaseView.error(res, "Rota não encontrada.", 404);
  }
}
