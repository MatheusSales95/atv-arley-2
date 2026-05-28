import { Response } from "express";
import { ListStructure } from "../models/ListStructure";
import { Queue } from "../models/Queue";
import { Stack } from "../models/Stack";
import { BaseView } from "./BaseView";

interface StatsPayload {
  total: number;
  stack: Stack<unknown>;
  queue: Queue<unknown>;
  list: ListStructure<unknown>;
}

export class StatsView extends BaseView {
  public static render(res: Response, { total, stack, queue, list }: StatsPayload): void {
    BaseView.success(res, {
      totalEstruturasCriadas: total,
      estruturas: [
        {
          id: stack.getId(),
          name: stack.name,
          tamanho: stack.getSize(),
          tipo: "pilha",
        },
        {
          id: queue.getId(),
          name: queue.name,
          tamanho: queue.getSize(),
          tipo: "fila",
        },
        {
          id: list.getId(),
          name: list.name,
          tamanho: list.getSize(),
          tipo: "lista",
        },
      ],
    });
  }
}
