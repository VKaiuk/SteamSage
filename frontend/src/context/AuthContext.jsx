import { createContext, useState, useEffect } from "react";
import { getAccessToken, setAccessToken, getStoredUser, setStoredUser, setRefreshToken, getRefreshToken, clearStoredTokens } from "../api/tokenStorage";
import { useMutation } from "@tanstack/react-query"
import { loginUser, registerUser, refreshToken, fetchMe } from "../api/auth";
import { setAuthCallback } from "../api/client";

export const AuthContext = createContext(null)

export function AuthProvider({children}){

    const [accessToken, setAccessTokenState] = useState(() => getAccessToken())
    const [user, setUserState] = useState(() => getStoredUser())

    function clearAuthStorage() {
        setUserState(null)
        setAccessTokenState(null)
        clearStoredTokens()
    }

    useEffect(() => {
        async function onTokenRefresh(){
            const refresh = getRefreshToken()
            if (!refresh) throw new Error("No refresh token")

            const res = await refreshToken({refresh})
            if (!res.ok) throw new Error("Failed to refresh token.")
            const tokens = await res.json()

            setAccessToken(tokens.access)
            setAccessTokenState(tokens.access)

            return tokens.access
        }

        function onLogout() {
            clearAuthStorage()
        }
        setAuthCallback({onTokenRefresh, onLogout})
    }, [])

    const loginMutation = useMutation({
        mutationFn: async (credentials) => {
            const res = await loginUser(credentials)

            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.non_field_errors ?? err.detail ?? "Login Failed")
            }

            const tokens = await res.json()
            setAccessToken(tokens.access)

            const resUser = await fetchMe()
            if (!resUser.ok) {
                clearStoredTokens()
                throw new Error("Failed to load user.")
            }

            const user = await resUser.json()

            return {tokens, user}
        },
        onSuccess: ({tokens, user}) => {
            setAccessTokenState(tokens.access)
            setUserState(user)
            
            setAccessToken(tokens.access)
            setRefreshToken(tokens.refresh)
            setStoredUser(user)
        }
    })

    const registerMutation = useMutation({
        mutationFn: async (formData) => {
            const res = await registerUser(formData)

            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.email ?? err.username ?? err.password ?? err.detail ?? "Registration Failed")
            }

            return res.json()
        }
    })

    function logout() {
        clearAuthStorage()
    }

    const values = {
        user,
        accessToken,
        login: loginMutation.mutate,
        isLoggingIn: loginMutation.isPending,
        loginError: loginMutation.error,
        register: registerMutation.mutate,
        isRegistering: registerMutation.isPending,
        registerError: registerMutation.error,
        logout
    }

    return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>
}