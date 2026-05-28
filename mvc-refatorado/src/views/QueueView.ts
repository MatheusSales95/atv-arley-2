import { Response } from "express";
import { Queue } from "../models/Queue";
import { BaseView } from "./BaseView";

export class QueueView extends BaseView {
  public static added(res: Response): void {
    BaseView.message(res, "Item adicionado na fila.", 201);
  }

  public static removed(res: Response, item: unknown): void {
    BaseView.success(res, { removido: item });
  }

  public static empty(res: Response): void {
    BaseView.error(res, "A fila está vazia.", 404);
  }

  public static peeked(res: Response, item: unknown): void {
    BaseView.success(res, { frente: item });
  }

  public static list(res: Response, queue: Queue<unknown>): void {
    BaseView.success(res, {
      estrutura: {
        id: queue.getId(),
        name: queue.name,
      },
      tamanho: queue.getSize(),
      itens: queue.getItems(),
    });
  }

  public static cleared(res: Response): void {
    BaseView.message(res, "Fila limpa com sucesso.");
  }

  public static missingItem(res: Response): void {
    BaseView.error(res, "Informe o campo 'item' no corpo da requisição.", 400);
  }
}
