"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { UserDetailContext } from "@/context/UserDetailContext";

const Provider = ({ children }: { children: React.ReactNode }) => {
  const [userDetail, setUserDetail] = useState<any>(null);

  useEffect(() => {
    const createNewUser = async () => {
      try {
        const result = await axios.post("/api/users");
        console.log(result.data);
        setUserDetail(result.data);
      } catch (error) {
        console.error("Failed to create/fetch user:", error);
      }
    };

    createNewUser();
  }, []);

  return (
    <UserDetailContext.Provider value={{ userDetail, setUserDetail }}>
      {children}
    </UserDetailContext.Provider>
  );
};

export default Provider;
