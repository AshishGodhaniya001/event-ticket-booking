import {Request,Response} from 'express';
import {BookingService} from '../services/bookingService';
export class BookingController{
  constructor(private readonly service:BookingService){}
  book=async(req:Request,res:Response)=>res.status(201).json(this.service.book(req.user!.id,Number(req.params.id),req.body));
  mine=async(req:Request,res:Response)=>res.json(this.service.list(req.user!.id));
  cancel=async(req:Request,res:Response)=>res.json(this.service.cancel(req.user!.id,Number(req.params.id)));
  addSeats=async(req:Request,res:Response)=>res.json(this.service.addSeats(Number(req.params.id),req.body));
}
