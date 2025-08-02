import { useState } from 'react';
import Router from 'next/router';
import useRequest from '../../hooks/useRequest';

const signIn = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { doRequest, errors } = useRequest({
    url: '/api/users/signIn',
    method: 'post',
    body: {
      email, password
    },
    onSuccess: () => Router.push('/')
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    doRequest();
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>Sign In</h1>
      <div className="form-group">
        <label htmlFor="signin-email">Email Address</label>
        <input 
          name="signin-email" 
          type="text" 
          className="form-control" 
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label htmlFor="signin-password">Password</label>
        <input 
          name="signin-password" 
          type="password" 
          className="form-control"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {errors}
      <button className="btn btn-primary">Sign In</button>
    </form>
  )
};

export default signIn;