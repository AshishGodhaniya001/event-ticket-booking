import { z } from 'zod';
import { EventRepository } from '../repositories/eventRepository';
import { AppError } from '../errors';

const eventSchema = z.object({
  eventCode: z.string().trim().min(1), name: z.string().trim().min(1), venue: z.string().trim().min(1),
  category: z.enum(['concert','conference','sports','theatre']), dateTime: z.string().datetime(),
  ticketPrice: z.number().finite().nonnegative(), seatsAvailable: z.number().int().nonnegative()
});

const normalizeDateBound = (value: string, endOfDay: boolean) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return `${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`;
};

export class EventService {
  constructor(private readonly events: EventRepository) {}
  create(input:unknown) { const data=eventSchema.safeParse(input); if(!data.success) throw new AppError(400,'Invalid event details'); return this.events.create(data.data); }
  list() { return this.events.listUpcoming(new Date().toISOString()); }
  search(query:Record<string,unknown>) {
    const filters:Record<string,string|number|undefined>={};
    for(const key of ['name','venue','category','from','to'] as const) if(typeof query[key]==='string') filters[key]=query[key] as string;
    for(const key of ['minPrice','maxPrice'] as const) if(query[key]!==undefined) { const value=Number(query[key]); if(!Number.isFinite(value)||value<0) throw new AppError(400,'Invalid price range'); filters[key]=value; }
    if(filters.from&&Number.isNaN(Date.parse(String(filters.from)))) throw new AppError(400,'Invalid date range');
    if(filters.to&&Number.isNaN(Date.parse(String(filters.to)))) throw new AppError(400,'Invalid date range');
    if(typeof filters.from==='string') filters.from=normalizeDateBound(filters.from,false);
    if(typeof filters.to==='string') filters.to=normalizeDateBound(filters.to,true);
    return this.events.search(filters,new Date().toISOString());
  }
  update(id:number,input:unknown) { const data=eventSchema.safeParse(input); if(!data.success) throw new AppError(400,'Invalid event details'); const updated=this.events.update(id,data.data); if(!updated) throw new AppError(404,'Event not found'); return updated; }
  delete(id:number) {
    if(this.events.hasBookings(id)) throw new AppError(409,'Event has bookings and cannot be deleted');
    if(!this.events.delete(id)) throw new AppError(404,'Event not found');
  }
}
