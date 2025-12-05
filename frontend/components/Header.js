import React from "react";
import styles from "../public/css/Header.module.css";
import Image from "next/image";

const Header = (params) => {
  return (
    <div className={styles.title}>
      <Image
        src="/img/Resident_Syn_Logo.png"
        width={180}
        height={100}
        className={styles.logo}
        alt="Logo"
      ></Image>
      <label>{params.titleText}</label>
    </div>
  );
};

export default Header;
