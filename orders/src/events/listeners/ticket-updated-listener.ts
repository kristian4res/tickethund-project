import { Message } from 'node-nats-streaming';
import { Subjects, Listener, TicketUpdatedEvent, NotFoundError } from '@tickethund/common';
import { Ticket } from '../../models/ticket';
import { queueGroupName } from './queue-group-name';

export class TicketUpdatedListener extends Listener<TicketUpdatedEvent> {
  subject: Subjects.TicketUpdated = Subjects.TicketUpdated;
  queueGroupName = queueGroupName;

  async onMessage(data: TicketUpdatedEvent['data'], msg: Message) {
    const existingTicket = await Ticket.findByEvent(data);

    if (!existingTicket) {
      throw new NotFoundError();
    }

    const { title, price } = data;
    
    existingTicket.set({ title, price });
    await existingTicket.save();

    msg.ack();
  }
}