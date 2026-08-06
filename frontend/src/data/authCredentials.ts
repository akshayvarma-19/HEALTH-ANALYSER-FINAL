export interface UserCredential {
  username: string;
  name: string;
  id: string;
  email: string;
}

export const STUDENT_CREDENTIALS: Record<string, { pass: string; name: string; id: string; email: string }> = {
  akshay: { pass: '123', name: 'Akshay', id: 'STU-101', email: 'akshay@student.edu' },
  deshana: { pass: '123', name: 'Deshana', id: 'STU-102', email: 'deshana@student.edu' }
};

export const COUNSELOR_CREDENTIALS: Record<string, { pass: string; name: string; id: string; email: string }> = {
  ram: { pass: '123', name: 'Ram', id: 'CNS-201', email: 'ram@counselor.edu' }
};

export const INSTITUTION_CREDENTIALS: Record<string, { pass: string; name: string; id: string; email: string }> = {
  srm: { pass: '123', name: 'SRM', id: 'INS-501', email: 'admin@srm.edu' }
};

export type PortalRole = 'student' | 'counselor' | 'institution';

export function validatePortalLogin(
  role: PortalRole,
  usernameInput: string,
  passwordInput: string
): { success: boolean; user?: { username: string; name: string; id: string; email: string } } {
  const cleanUser = usernameInput.trim().toLowerCase();
  const cleanPass = passwordInput.trim();

  let dict: Record<string, { pass: string; name: string; id: string; email: string }> = {};
  if (role === 'student') dict = STUDENT_CREDENTIALS;
  else if (role === 'counselor') dict = COUNSELOR_CREDENTIALS;
  else if (role === 'institution') dict = INSTITUTION_CREDENTIALS;

  const found = dict[cleanUser];
  if (found && found.pass === cleanPass) {
    return {
      success: true,
      user: {
        username: cleanUser,
        name: found.name,
        id: found.id,
        email: found.email
      }
    };
  }

  return { success: false };
}
