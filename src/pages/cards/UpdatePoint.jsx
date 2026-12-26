import React from 'react';
import './Updates.css';

const UpdatePoint = (props) => (
  <article className="chronicle-plaque">
    <span className="chronicle-plaque__marker" aria-hidden="true" />
    <p className="chronicle-plaque__text">{props.text}</p>
  </article>
);

export default UpdatePoint;
