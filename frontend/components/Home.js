import React from "react";
import Header from "../components/Header";
// import UserList from '../components/UserList';

function Home() {
  return (
    <div className="content">
      <Header />
      <main className="mainComponent">
        <h1>Welcome to our application!</h1>
        {/* <UserList /> */}
        {/* Load other components or content here */}
      </main>
    </div>
  );
}

export default Home;
