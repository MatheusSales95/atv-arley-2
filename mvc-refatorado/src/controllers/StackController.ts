import { Request, Response } from "express";
import { stack } from "../models/instances";
import { StackView } from "../views/StackView";

export class StackController {
  public add(req: Request, res: Response): void {
    const { item } = req.body;

    if (item === undefined) {
      StackView.missingItem(res);
      return;
    }

    stack.add(item);
    StackView.added(res);
  }

  public remove(_req: Request, res: Response): void {
    const removed = stack.remove();

    if (removed === undefined) {
      StackView.empty(res);
      return;
    }

    StackView.removed(res, removed);
  }

  public peek(_req: Request, res: Response): void {
    const top = stack.peek();

    if (top === undefined) {
      StackView.empty(res);
      return;
    }

    StackView.peeked(res, top);
  }

  public getAll(_req: Request, res: Response): void {
    StackView.list(res, stack);
  }

  public clear(_req: Request, res: Response): void {
    stack.clear();
    StackView.cleared(res);
  }
}
