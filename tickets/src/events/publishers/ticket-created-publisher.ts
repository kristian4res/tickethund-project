import { Publisher, Subjects, TicketCreatedEvent } from '@tickethund/common';

export class TicketCreatedPublisher extends Publisher<TicketCreatedEvent> {
  readonly subject: Subjects.TicketCreated = Subjects.TicketCreated;
}