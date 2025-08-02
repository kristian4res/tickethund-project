import { Subjects, Publisher, PaymentCreatedEvent } from "@tickethund/common";

export class PaymentCreatedPublisher extends Publisher<PaymentCreatedEvent> {
  subject: Subjects.PaymentCreated = Subjects.PaymentCreated;
};