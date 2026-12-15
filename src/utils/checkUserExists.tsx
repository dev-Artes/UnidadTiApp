import { getUserByEmail } from "../services";
import type { CheckUserExistsPayload } from "../types/entidades";

export const checkUserExists = async ( user: CheckUserExistsPayload ): Promise<boolean> => {
    const existingUser = await getUserByEmail(user.email)
    return existingUser !== null
}