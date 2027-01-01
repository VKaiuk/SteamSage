function FormField({label, hint, ...inputProps}){
    return (
        <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">{label}</span>
            <input className="input w-full" required {...inputProps} />
            {hint && <span className="text-xs opacity-70">{hint}</span>}
        </label>
    )
}

export default FormField
