import React from "react";

const Button = ({ name, type, value, onClick, disabled, classes }) => {
  return (
    <div className={classes}>
      <button
        type={type}
        name={name}
        id={name}
        onClick={onClick}
        disabled={disabled}
      >
        {value}
      </button>
    </div>
  );
};

export default Button;
