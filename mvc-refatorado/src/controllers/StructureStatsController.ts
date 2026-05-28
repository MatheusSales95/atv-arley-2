import { Request, Response } from "express";
import { LinearStructure } from "../models/LinearStructure";
import { list, queue, stack } from "../models/instances";
import { StatsView } from "../views/StatsView";

export class StructureStatsController {
  public getStats(_req: Request, res: Response): void {
    StatsView.render(res, {
      total: LinearStructure.getCreatedStructures(),
      stack,
      queue,
      list,
    });
  }
}
