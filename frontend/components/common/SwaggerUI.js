import React from 'react';
import SwaggerUIReact from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';

const SwaggerUI = ({ url }) => {
  return <SwaggerUIReact url={url} />;
};

export default SwaggerUI;
