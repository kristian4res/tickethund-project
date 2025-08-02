import { Ticket } from '../ticket';

it('implements optimistic concurrency control', async () => {
  // Create ticket instance
  const ticket = Ticket.build({
    title: 'concerto',
    price: 200,
    userId: '123'
  });

  // Save the ticket to the database
  await ticket.save();

  // Fetch the ticket twice (i.e. two references to the same document with the same version number)
  const firstInstance = await Ticket.findById(ticket.id);
  const secondInstance = await Ticket.findById(ticket.id);

  // Make two separate changes to fetched tickets
  firstInstance!.set({ price: '299' });
  secondInstance!.set({ price: '199' });

  // Save the first fetched ticket and expect a success 
  // (versioning plugin should accept change as it passes the version check)
  await firstInstance!.save();

  // Save the second fetched ticket and expect an error, causing an early return 
  // (versioning plugin should reject change as it fails the version check)
  try {
    await secondInstance!.save();
  } catch (err) {
    return;
  }

  throw new Error('Should not reach this error!');
});

it('increments the version number on multiple saves', async () => {
  const ticket = Ticket.build({
    title: 'concert',
    price: 20,
    userId: '123'
  });

  // Ticket version is 0 by default
  await ticket.save();
  expect(ticket.version).toEqual(0);

  // Applying another operation will increment the version
  await ticket.save();
  expect(ticket.version).toEqual(1);

  await ticket.save();
  expect(ticket.version).toEqual(2);
});