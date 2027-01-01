import apiClient from "./client";
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1'

export async function loginUser({email, password}){
    return apiClient('/login/', {
        method: "POST",
        body: JSON.stringify({email, password})
    })
}

export async function registerUser({username, email, password}){
    return apiClient('/register/', {
        method: "POST",
        body: JSON.stringify({username, email, password})
    })
}


export async function refreshToken({ refresh }) {
    return fetch(
        `${BASE_URL}/token/refresh/`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ refresh })
        }
    )
}

export async function fetchMe(){
    return apiClient("/user-info/")
}

export async function updateMe(data){
    return apiClient("/user-info/", {
        method: "PATCH",
        body: JSON.stringify(data)
    })
}
