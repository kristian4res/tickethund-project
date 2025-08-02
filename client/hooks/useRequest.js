import axios from 'axios';
import { useState } from 'react';

const useRequest = ({ url, method, body, onSuccess }) => {
  const [errors, setErrors] = useState(null);

  const doRequest = async (props={}) => {
    try {
      // Reset messages
      setErrors(null);

      // Create request to backend
      const response = await axios[method](url, {...body, ...props});

      if (onSuccess) {
        onSuccess(response.data);
      }

      return response.data;
    } catch (error) {
      // Create list of errors to display
      setErrors(
        <div className="alert alert-danger">
          <h4>Alert</h4>
          <ul className="my-0">
            {
              error.response.data.errors
                .map(
                  (err, idx) => <li key={idx}>{err.message}</li>
                )
            }
          </ul>
        </div>
      )
    }
  };

  // Return as an object to disregard order
  return { doRequest, errors };
};

export default useRequest;