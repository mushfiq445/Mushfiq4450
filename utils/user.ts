/**
 * Generates a unique username from an email, checking against existing usernames.
 * @param email The user's email address.
 * @param existingUsernames A list of usernames that are already taken.
 * @returns A unique username string.
 */
export const generateUniqueUsername = (email: string, existingUsernames: string[]): string => {
    // 1. Create a base username from the email
    const namePart = email.split('@')[0];
    const baseUsername = namePart
        .replace(/[^a-zA-Z0-9]/g, '') // Sanitize: remove non-alphanumeric chars
        .slice(0, 15); // Limit length
    
    const finalBase = baseUsername.charAt(0).toUpperCase() + baseUsername.slice(1) || 'User';

    // 2. Check for uniqueness
    if (!existingUsernames.includes(finalBase)) {
        return finalBase;
    }

    // 3. If not unique, find a suffix
    let suffix = 1;
    let newUsername: string;
    do {
        const paddedSuffix = suffix.toString().padStart(2, '0');
        newUsername = `${finalBase}-${paddedSuffix}`;
        suffix++;
    } while (existingUsernames.includes(newUsername));

    return newUsername;
};

// Generates a consistent, colorful avatar from a user's email.
// Uses ui-avatars.com for a simple, yet effective implementation.
export const generateAvatarUrl = (email: string): string => {
    const name = email.split('@')[0];
    const initials = name.substring(0, 2).toUpperCase();
    
    // Simple hash function to get a consistent color from the email string
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
        hash = email.charCodeAt(i) + ((hash << 5) - hash);
    }
    const color = (hash & 0x00FFFFFF).toString(16).toUpperCase();
    const bgColor = "000000".substring(0, 6 - color.length) + color;
    
    return `https://ui-avatars.com/api/?name=${initials}&background=${bgColor}&color=fff&size=128&bold=true`;
};