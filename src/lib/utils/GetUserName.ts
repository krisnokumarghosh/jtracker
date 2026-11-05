import { getUserSession } from "../core/session"

export const getUserName = async () => {
    const currentUser = await getUserSession()
    const userName = currentUser?.name?.split(" ")
    return userName?.[0] ?? ""
}
