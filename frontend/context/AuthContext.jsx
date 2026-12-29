import { createContext, useState } from "react";
import { getAccessToken, getStoredUser } from "../src/api/tokenStorage";
import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query"
import apiClient from "../src/api/client";

export const AuthContext = createContext(null)

export function AuthProvider({children}){

    const [accessToken, setAccessToken] = useState(() => getAccessToken())
    const [user, setUserState] = useState(() => getStoredUser())

    function clearAuthStorage() {
        setUserState(null)
        setAccessToken(null)
    }

    const loginMutation = useMutation({
        mutationFn: async (credentials) => {
            const res = await apiClient("/login")
        }
    })

    return <AuthContext.Provider>{children}</AuthContext.Provider>
}