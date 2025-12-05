import React from "react";

const SubTitle = ({ titleText, extraClass }) => {
  return <div className={`subTitle ${extraClass}`}>{titleText}</div>;
};

export default SubTitle;
