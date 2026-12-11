import { Request, Response } from 'express';
import { EventService } from '../services/eventService';
export class EventController {
  constructor(private readonly service:EventService){}
  create=async(req:Request,res:Response)=>res.status(201).json(await this.service.create(req.body));
  list=async(_req:Request,res:Response)=>res.json(this.service.list());
  search=async(req:Request,res:Response)=>res.json(this.service.search(req.query as Record<string,unknown>));
  update=async(req:Request,res:Response)=>res.json(await this.service.update(Number(req.params.id),req.body));
  delete=async(req:Request,res:Response)=>{this.service.delete(Number(req.params.id));res.status(204).end();};
}
