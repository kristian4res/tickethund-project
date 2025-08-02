import { Subjects, Publisher, ExpirationCompleteEvent } from '@tickethund/common';

export class ExpirationCompletePublisher extends Publisher<ExpirationCompleteEvent> {
  subject: Subjects.ExpirationComplete = Subjects.ExpirationComplete;
}