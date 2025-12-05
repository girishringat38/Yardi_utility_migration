import React from "react";

const Input = ({
  label,
  name,
  type,
  value,
  onChange,
  placeholder,
  classes,
  isRequired,
}) => {
  return (
    <div className={classes}>
      {"" != label ? <label htmlFor={name}>{label}:</label> : ""}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={isRequired}
      />
    </div>
  );
};

export default Input;
