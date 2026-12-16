// Shared, testable SDK dispatch. Credentials stay in memory and are sent only
// through the existing same-origin Neon client. Never log or persist this input.
export function submitAuthStep(client, { mode, resetToken, codeSent, email, password, name, otp }) {
  if (resetToken) return client.resetPassword({ newPassword: password, token: resetToken });
  if (mode === 'signup') return client.signUp.email({ email, password, name });
  if (mode === 'reset') return codeSent
    ? client.emailOtp.resetPassword({ email, otp, password })
    : client.emailOtp.sendVerificationOtp({ email, type: 'forget-password' });
  return client.signIn.email({ email, password });
}
export function authFailureMessage(mode, ru, resetting = false) {
  if (mode === 'reset' || resetting) return ru
    ? 'Не удалось выполнить сброс. Проверьте код или запросите новый и повторите попытку.'
    : 'Unable to complete the reset. Check your code or request a new one and try again.';
  if (mode === 'signup') return ru
    ? 'Не удалось завершить регистрацию. Попробуйте войти или восстановить пароль.'
    : 'Unable to complete registration. Try signing in or resetting your password.';
  return ru ? 'Не удалось войти. Проверьте данные и повторите попытку.'
    : 'Unable to sign in. Check your details and try again.';
}
