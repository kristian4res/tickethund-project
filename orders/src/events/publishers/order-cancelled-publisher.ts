import { Publisher, OrderCancelledEvent, Subjects } from "@tickethund/common";

export class OrderCancelledPublisher extends Publisher<OrderCancelledEvent> {
  subject: Subjects.OrderCancelled = Subjects.OrderCancelled;
};