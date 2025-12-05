import React, { useEffect, useState } from "react";

const CustomerList = () => {
  const [swaggerUrl, setSwaggerUrl] = useState("");

  useEffect(() => {
    const fetchSwaggerUrl = async () => {
      try {
        const response = await fetch("http://localhost:3001/api-docs");
        if (response.ok) {
          const data = await response.json();
          setSwaggerUrl(data.url);
        } else {
          throw new Error("Failed to fetch Swagger documentation");
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchSwaggerUrl();
  }, []);

  return (
    <div>
      {swaggerUrl ? (
        <iframe
          title="Swagger Documentation"
          src={swaggerUrl}
          style={{ width: "100%", height: "800px", border: "none" }}
        />
      ) : (
        <p>Loading Swagger documentation...</p>
      )}
    </div>
  );
};

export default CustomerList;
