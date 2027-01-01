import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchMe, updateMe } from "../../api/auth";
import { getData } from "../../api/getData";
import { useAuth } from "../../hooks/useAuth";

function EmailSetting(){
    const { user } = useAuth()
    const queryClient = useQueryClient()
    const queryKey = ["me", user.id]

    const { data } = useQuery({
        queryKey,
        queryFn: async () => getData(await fetchMe(), "Failed to load settings.")
    })

    const { mutate, error, isPending } = useMutation({
        mutationFn: async (enabled) => getData(
            await updateMe({email_notifications: enabled}),
            "Failed to save. Please try again."
        ),
        onSuccess: (newData) => queryClient.setQueryData(queryKey, newData)
    })

    if (!data) return null

    return (
        <div className="mb-4 text-sm">
            <label className="flex w-fit cursor-pointer items-center gap-2 font-semibold">
                <input
                    type="checkbox"
                    className="checkbox checkbox-primary checkbox-sm"
                    checked={data.email_notifications}
                    disabled={isPending}
                    onChange={(event) => mutate(event.target.checked)}
                />
                Email me when a price drops
            </label>
            <p className="mt-1 opacity-70">If you don't see our emails, check your spam folder.</p>
            {error && <p role="alert" className="mt-1 text-error">{error.message}</p>}
        </div>
    )
}

export default EmailSetting
