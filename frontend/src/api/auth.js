import apiClient, { BASE_URL } from "./client";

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
