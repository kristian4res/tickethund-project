import { Publisher, Subjects, TicketUpdatedEvent } from '@tickethund/common';

export class TicketUpdatedPublisher extends Publisher<TicketUpdatedEvent> {
  readonly subject: Subjects.TicketUpdated = Subjects.TicketUpdated;
}