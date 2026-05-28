import { Request, Response } from "express";
import { queue } from "../models/instances";
import { QueueView } from "../views/QueueView";

export class QueueController {
  public add(req: Request, res: Response): void {
    const { item } = req.body;

    if (item === undefined) {
      QueueView.missingItem(res);
      return;
    }

    queue.add(item);
    QueueView.added(res);
  }

  public remove(_req: Request, res: Response): void {
    const removed = queue.remove();

    if (removed === undefined) {
      QueueView.empty(res);
      return;
    }

    QueueView.removed(res, removed);
  }

  public peek(_req: Request, res: Response): void {
    const front = queue.peek();

    if (front === undefined) {
      QueueView.empty(res);
      return;
    }

    QueueView.peeked(res, front);
  }

  public getAll(_req: Request, res: Response): void {
    QueueView.list(res, queue);
  }

  public clear(_req: Request, res: Response): void {
    queue.clear();
    QueueView.cleared(res);
  }
}
