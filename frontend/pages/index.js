import React from "react";
import Header from "../components/Header";
import SubTitle from "../components/common/SubTitle";
import Link from "next/link";

function MainApp() {
  return (
    <div className="content content-width-350">
      <Header titleText="Home" />
      <main className="mainComponent">
        <SubTitle titleText="Yardi Integration Services" />
        <SubTitle titleText="Available WebService Server APIs" />
        <Link href="/api-docs">Customer</Link>
        <br />
        <Link href="/public/wsdl/property">Property</Link>
        <br />
        <Link href="/api-docs">Diagnostics</Link>
        <br />
        <Link href="/api-docs">Payments</Link>
        <br />
        <Link href="/api-docs">Maintenance</Link>
        <br />
        <SubTitle titleText="Other Tools" />
        <Link href="/config/login">Configuration utility</Link>
        <br />
        <Link href="http://localhost:3000/api-docs/user#/default/get_api_property__id_">Swagger</Link>
        <br />
      </main>
    </div>
  );
}

export default MainApp;
