import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import ErrorMessage from "../components/shared/ErrorMessage";
import FormField from "../components/shared/FormField";
import { useAuth } from "../hooks/useAuth";

function LoginPage(){
    const { user, login, isLoggingIn, loginError } = useAuth()
    const { state } = useLocation()

    const [email, setEmail] = useState(state?.email ?? "")
    const [password, setPassword] = useState("")
    const [submitted, setSubmitted] = useState(false)

    if (user) {
        return <Navigate to={state?.from ?? "/"} replace />
    }

    function handleSubmit(e){
        e.preventDefault()
        setSubmitted(true)
        login({email, password})
    }

    return (
        <div className="flex flex-1 items-center justify-center">
            <div className="card w-full max-w-sm border border-base-300 bg-base-100">
                <form className="card-body gap-4" onSubmit={handleSubmit}>
                    <h1 className="card-title text-2xl">Log in</h1>

                    {state?.registered && !submitted && (
                        <p role="status" className="alert alert-success">Account created. You can log in now.</p>
                    )}
                    {submitted && loginError && <ErrorMessage error={loginError} />}

                    <FormField
                        label="Email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                    />
                    <FormField
                        label="Password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                    />

                    <button type="submit" className="btn btn-primary" disabled={isLoggingIn}>
                        {isLoggingIn ? "Logging in..." : "Log in"}
                    </button>

                    <p className="text-center text-sm">
                        No account yet?{" "}
                        <Link to="/register" state={{from: state?.from}} className="link link-primary">Register</Link>
                    </p>
                </form>
            </div>
        </div>
    )
}

export default LoginPage
