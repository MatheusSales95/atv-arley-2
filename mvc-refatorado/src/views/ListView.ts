import { Response } from "express";
import { ListStructure } from "../models/ListStructure";
import { BaseView } from "./BaseView";

export class ListView extends BaseView {
  public static added(res: Response): void {
    BaseView.message(res, "Item adicionado na lista.", 201);
  }

  public static removed(res: Response, item: unknown): void {
    BaseView.success(res, { removido: item });
  }

  public static removedAt(res: Response, item: unknown, index: number): void {
    BaseView.success(res, { removido: item, indice: index });
  }

  public static itemAt(res: Response, item: unknown, index: number): void {
    BaseView.success(res, { indice: index, item });
  }

  public static empty(res: Response): void {
    BaseView.error(res, "A lista está vazia.", 404);
  }

  public static invalidIndex(res: Response): void {
    BaseView.error(res, "O parâmetro index deve ser um número.", 400);
  }

  public static notFoundForRemoval(res: Response): void {
    BaseView.error(res, "Índice inválido para remoção.", 404);
  }

  public static notFoundForQuery(res: Response): void {
    BaseView.error(res, "Índice inválido para consulta.", 404);
  }

  public static peeked(res: Response, item: unknown): void {
    BaseView.success(res, { ultimo: item });
  }

  public static list(res: Response, list: ListStructure<unknown>): void {
    BaseView.success(res, {
      estrutura: {
        id: list.getId(),
        name: list.name,
      },
      tamanho: list.getSize(),
      itens: list.getItems(),
    });
  }

  public static cleared(res: Response): void {
    BaseView.message(res, "Lista limpa com sucesso.");
  }

  public static missingItem(res: Response): void {
    BaseView.error(res, "Informe o campo 'item' no corpo da requisição.", 400);
  }
}
