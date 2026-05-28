import { Response } from "express";
import { Stack } from "../models/Stack";
import { BaseView } from "./BaseView";

export class StackView extends BaseView {
  public static added(res: Response): void {
    BaseView.message(res, "Item adicionado na pilha.", 201);
  }

  public static removed(res: Response, item: unknown): void {
    BaseView.success(res, { removido: item });
  }

  public static empty(res: Response): void {
    BaseView.error(res, "A pilha está vazia.", 404);
  }

  public static peeked(res: Response, item: unknown): void {
    BaseView.success(res, { topo: item });
  }

  public static list(res: Response, stack: Stack<unknown>): void {
    BaseView.success(res, {
      estrutura: {
        id: stack.getId(),
        name: stack.name,
      },
      tamanho: stack.getSize(),
      itens: stack.getItems(),
    });
  }

  public static cleared(res: Response): void {
    BaseView.message(res, "Pilha limpa com sucesso.");
  }

  public static missingItem(res: Response): void {
    BaseView.error(res, "Informe o campo 'item' no corpo da requisição.", 400);
  }
}
