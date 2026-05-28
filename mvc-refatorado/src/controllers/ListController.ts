import { Request, Response } from "express";
import { list } from "../models/instances";
import { ListView } from "../views/ListView";

export class ListController {
  public add(req: Request, res: Response): void {
    const { item } = req.body;

    if (item === undefined) {
      ListView.missingItem(res);
      return;
    }

    list.add(item);
    ListView.added(res);
  }

  public remove(_req: Request, res: Response): void {
    const removed = list.remove();

    if (removed === undefined) {
      ListView.empty(res);
      return;
    }

    ListView.removed(res, removed);
  }

  public removeAt(req: Request, res: Response): void {
    const index = Number(req.params.index);

    if (Number.isNaN(index)) {
      ListView.invalidIndex(res);
      return;
    }

    const removed = list.removeAt(index);

    if (removed === undefined) {
      ListView.notFoundForRemoval(res);
      return;
    }

    ListView.removedAt(res, removed, index);
  }

  public getAt(req: Request, res: Response): void {
    const index = Number(req.params.index);

    if (Number.isNaN(index)) {
      ListView.invalidIndex(res);
      return;
    }

    const item = list.getAt(index);

    if (item === undefined) {
      ListView.notFoundForQuery(res);
      return;
    }

    ListView.itemAt(res, item, index);
  }

  public peek(_req: Request, res: Response): void {
    const last = list.peek();

    if (last === undefined) {
      ListView.empty(res);
      return;
    }

    ListView.peeked(res, last);
  }

  public getAll(_req: Request, res: Response): void {
    ListView.list(res, list);
  }

  public clear(_req: Request, res: Response): void {
    list.clear();
    ListView.cleared(res);
  }
}
