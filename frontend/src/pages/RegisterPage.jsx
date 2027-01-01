import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import ErrorMessage from "../components/shared/ErrorMessage";
import FormField from "../components/shared/FormField";
import { useAuth } from "../hooks/useAuth";

function RegisterPage(){
    const { user, register, isRegistering, registerError } = useAuth()
    const { state } = useLocation()
    const navigate = useNavigate()

    const [formData, setFormData] = useState({username: "", email: "", password: ""})
    const [submitted, setSubmitted] = useState(false)

    if (user) {
        return <Navigate to={state?.from ?? "/"} replace />
    }

    function handleChange(event){
        const { name, value } = event.target
        setFormData((current) => ({...current, [name]: value}))
    }

    function handleSubmit(event){
        event.preventDefault()
        setSubmitted(true)
        register(formData, {
            onSuccess: () => navigate("/login", {
                replace: true,
                state: {registered: true, email: formData.email, from: state?.from}
            })
        })
    }

    return (
        <div className="flex flex-1 items-center justify-center">
            <div className="card w-full max-w-sm border border-base-300 bg-base-100">
                <form className="card-body gap-4" onSubmit={handleSubmit}>
                    <h1 className="card-title text-2xl">Create account</h1>

                    {submitted && registerError && <ErrorMessage error={registerError} />}

                    <FormField
                        label="Username"
                        name="username"
                        autoComplete="username"
                        maxLength={150}
                        value={formData.username}
                        onChange={handleChange}
                    />
                    <FormField
                        label="Email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                    />
                    <FormField
                        label="Password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        hint="At least 8 characters, with an uppercase letter, a lowercase letter and a number."
                        value={formData.password}
                        onChange={handleChange}
                    />

                    <button type="submit" className="btn btn-primary" disabled={isRegistering}>
                        {isRegistering ? "Creating account..." : "Register"}
                    </button>

                    <p className="text-center text-sm">
                        Already have an account?{" "}
                        <Link to="/login" state={{from: state?.from}} className="link link-primary">Log in</Link>
                    </p>
                </form>
            </div>
        </div>
    )
}

export default RegisterPage
