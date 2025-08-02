import Router from "next/router";
import { useEffect, useState } from "react";
import useRequest from '../../hooks/useRequest';
import StripeCheckout from 'react-stripe-checkout';

const PUBLIC_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

const OrderShow = ({ currentUser, order }) => {
  const [timeLeft, setTimeLeft] = useState(0);
  const { doRequest, errors } = useRequest({
    url: '/api/payments',
    method: 'post',
    body: {
      orderId: order.id,
    },
    onSuccess: () => Router.push('/orders'),
  });

  useEffect(() => {
    const findTimeLeft = () => {
      const secondsLeftTillExpiry = (new Date(order.expiresAt) - new Date()) / 1000;
      setTimeLeft(Math.round(secondsLeftTillExpiry));
    };

    // Invoke findTimeLeft to show full time
    findTimeLeft();
    // Repeatedly call findTimeLeft every 1s
    const timerId = setInterval(findTimeLeft, 1000);

    // Returning a function from a useEffect 
    // will mean that the returned function is invoked
    // before the component destroyed, i.e. navigate away
    return () => {
      clearInterval(timerId);
    };
  }, [order]);

  if (timeLeft < 0) {
    return (
      <div>
        <h1>Order has expired</h1>
        <button 
          className="btn btn-primary"
          onClick={() => Router.push('/')}
        >
         Go home
        </button>
      </div>
    )
  }

  return (
    <div>
      Time left to complete purchase: { timeLeft } seconds
      <StripeCheckout
        token={({ id }) => doRequest({ token: id })}
        stripeKey={process.env.STRIPE_PUBLIC_KEY || PUBLIC_KEY }
        amount={order.ticket.price * 100}
        email={currentUser.email}
      />
      {errors}
    </div>
  );
};

OrderShow.getInitialProps = async (context, client) => {
  const { orderId } = context.query;
  const { data } = await client.get(`/api/orders/${orderId}`);

  return { order: data };
};

export default OrderShow;