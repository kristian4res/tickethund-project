export const natsWrapper = {
  client: {
    // Using jest to create, track and test a custom function
    publish: jest
      .fn()
      .mockImplementation(
        (subject: string, data: string, callback: () => void) => {
          callback();
        }
    )
  }
};