// A spinner and a message, plus a note if the free server is slow to wake up
import { useEffect, useState } from "react";

export default function Loading({ message = 'Loading...' }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className='loading' role='status'>
      <span className='spinner' aria-hidden='true'></span>
      <p>{message}</p>
      {slow && (
        <p className='loading-slow'>
          The free server is waking up. This can take up to a minute.
        </p>
      )}
    </div>
  );
}