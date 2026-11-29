'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { AUTH_BUTTON_PRIMARY } from '@/components/auth/auth-button-styles'
import { AuthHeading } from '@/components/auth/auth-heading'
import { AuthInput } from '@/components/auth/auth-input'
import { AuthPasswordInput } from '@/components/auth/auth-password-input'
import { OtpField } from '@/components/auth/otp-field'
import { StepProgress } from '@/components/auth/step-progress'
import { FieldError } from '@/components/auth/field-error'
import { Icon } from '@/components/ui/icon'
import { Label } from '@/components/ui/label'
import { useForgotPassword, useVerifyOtp, useResetPassword } from '@/lib/hooks/api'
import {
  OTP_LENGTH,
  forgotPasswordSchema,
  otpVerifySchema,
  resetPasswordSchema,
  type ForgotPasswordFormData,
  type OtpVerifyFormData,
  type ResetPasswordFormData,
} from '@/lib/validations'

/**
 * Password reset, end to end.
 *
 * The login page has linked here since the auth rebuild, and the route did not
 * exist — every "Forgot password?" click was a 404. The API side was already
 * complete (`/auth/forgot-password` → `/verify` → `/reset-password`, each step
 * handing a short-lived token to the next) and so were the hooks; only the
 * screen was missing.
 *
 * Three steps on one route rather than three routes: the tokens are
 * short-lived and belong in memory, not in a URL someone can copy or a
 * history entry the back button returns to.
 *
 * The code arrives by EMAIL for now, the same as account verification — SMS
 * delivery is not working on the backend yet (docs/backend-questions.md).
 */

type Step = 'phone' | 'code' | 'password' | 'done'

const STEP_NUMBER: Record<Exclude<Step, 'done'>, number> = {
  phone: 1,
  code: 2,
  password: 3,
}

/**
 * The spec says each step "returns short-lived token" without naming the
 * field. Read the likely places rather than guessing one and failing silently
 * when the backend nests it.
 */
function readToken(response: unknown): string | undefined {
  if (!response || typeof response !== 'object') return undefined
  const r = response as Record<string, unknown>
  const nested = (key: string) => {
    const v = r[key]
    return v && typeof v === 'object' ? (v as Record<string, unknown>).token : undefined
  }
  const found = r.token ?? nested('access') ?? nested('data')
  return typeof found === 'string' && found.length > 0 ? found : undefined
}

export default function ForgotPasswordPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('phone')
  const [msisdn, setMsisdn] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [passwordToken, setPasswordToken] = useState('')
  const [tokenMissing, setTokenMissing] = useState(false)

  const { mutate: requestCode, isLoading: isRequesting } = useForgotPassword()
  const { mutate: verifyCode, isLoading: isVerifying } = useVerifyOtp()
  const { mutate: resetPassword, isLoading: isResetting } = useResetPassword({
    successMessage: undefined,
  })

  const phoneForm = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { msisdn: '' },
  })
  const codeForm = useForm<OtpVerifyFormData>({
    resolver: zodResolver(otpVerifySchema),
    defaultValues: { otp: '' },
  })
  const passwordForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { new_password: '', confirm_password: '' },
  })

  const sendCode = async (data: ForgotPasswordFormData) => {
    const res = await requestCode(data)
    if (!res) return
    const token = readToken(res)
    if (!token) {
      setTokenMissing(true)
      return
    }
    setTokenMissing(false)
    setMsisdn(data.msisdn)
    setResetToken(token)
    codeForm.reset({ otp: '' })
    setStep('code')
  }

  const checkCode = async (data: OtpVerifyFormData) => {
    const res = await verifyCode({ otp: data.otp, token: resetToken })
    if (!res) return
    // Fall back to the first token if the verify step does not issue a new one.
    setPasswordToken(readToken(res) ?? resetToken)
    setStep('password')
  }

  const savePassword = async (data: ResetPasswordFormData) => {
    const res = await resetPassword({ ...data, token: passwordToken })
    if (!res) return
    setStep('done')
  }

  if (step === 'done') {
    return (
      <div className="space-y-8">
        <AuthHeading accent="updated" description="You can now sign in with your new password.">
          Password
        </AuthHeading>
        <Button
          type="button"
          className={cn(AUTH_BUTTON_PRIMARY, 'w-full')}
          onClick={() => router.push('/login')}
        >
          Back to sign in
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <AuthHeading
        accent="password"
        description={
          step === 'phone'
            ? 'Enter the phone number on your account and we will email you a code.'
            : step === 'code'
              ? `Enter the ${OTP_LENGTH}-digit code we emailed to the account for ${msisdn}.`
              : 'Choose a new password for your account.'
        }
      >
        {step === 'password' ? 'Set a new' : 'Reset your'}
      </AuthHeading>

      <StepProgress current={STEP_NUMBER[step]} total={3} />

      {step === 'phone' ? (
        <form onSubmit={phoneForm.handleSubmit(sendCode)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="msisdn">Phone number</Label>
            <AuthInput
              id="msisdn"
              type="tel"
              autoComplete="tel"
              placeholder="254700000000"
              aria-invalid={phoneForm.formState.errors.msisdn ? true : undefined}
              aria-describedby={phoneForm.formState.errors.msisdn ? 'msisdn-error' : undefined}
              {...phoneForm.register('msisdn')}
              disabled={isRequesting}
            />
            <FieldError id="msisdn-error" message={phoneForm.formState.errors.msisdn?.message} />
            {tokenMissing ? (
              <FieldError
                id="token-error"
                message="The code was sent, but the server did not return the reset session. Please try again or contact support."
              />
            ) : null}
          </div>

          <Button type="submit" className={cn(AUTH_BUTTON_PRIMARY, 'w-full')} disabled={isRequesting}>
            {isRequesting ? (
              <>
                <Icon name="Loader2" className="mr-2 h-4 w-4 animate-spin" />
                Sending code...
              </>
            ) : (
              'Send reset code'
            )}
          </Button>
        </form>
      ) : null}

      {step === 'code' ? (
        <form onSubmit={codeForm.handleSubmit(checkCode)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="otp">Reset code</Label>
            <Controller
              name="otp"
              control={codeForm.control}
              render={({ field }) => (
                <OtpField
                  value={field.value ?? ''}
                  onChange={field.onChange}
                  disabled={isVerifying}
                  invalid={Boolean(codeForm.formState.errors.otp)}
                  describedBy={codeForm.formState.errors.otp ? 'otp-error' : undefined}
                />
              )}
            />
            <FieldError id="otp-error" message={codeForm.formState.errors.otp?.message} />
          </div>

          <Button type="submit" className={cn(AUTH_BUTTON_PRIMARY, 'w-full')} disabled={isVerifying}>
            {isVerifying ? (
              <>
                <Icon name="Loader2" className="mr-2 h-4 w-4 animate-spin" />
                Checking...
              </>
            ) : (
              'Continue'
            )}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            <button
              type="button"
              onClick={() => sendCode({ msisdn })}
              disabled={isRequesting}
              className="cursor-pointer font-medium text-foreground underline underline-offset-4 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isRequesting ? 'Sending...' : "Didn't get a code? Resend"}
            </button>
            {' · '}
            <button
              type="button"
              onClick={() => setStep('phone')}
              className="cursor-pointer font-medium text-foreground underline underline-offset-4"
            >
              Use a different number
            </button>
          </p>
        </form>
      ) : null}

      {step === 'password' ? (
        <form onSubmit={passwordForm.handleSubmit(savePassword)} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new_password">New password</Label>
              <AuthPasswordInput
                id="new_password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                aria-invalid={passwordForm.formState.errors.new_password ? true : undefined}
                aria-describedby={
                  passwordForm.formState.errors.new_password ? 'new-password-error' : undefined
                }
                {...passwordForm.register('new_password')}
                disabled={isResetting}
              />
              <FieldError
                id="new-password-error"
                message={passwordForm.formState.errors.new_password?.message}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm_password">Confirm password</Label>
              <AuthPasswordInput
                id="confirm_password"
                autoComplete="new-password"
                placeholder="Type it again"
                aria-invalid={passwordForm.formState.errors.confirm_password ? true : undefined}
                aria-describedby={
                  passwordForm.formState.errors.confirm_password ? 'confirm-password-error' : undefined
                }
                {...passwordForm.register('confirm_password')}
                disabled={isResetting}
              />
              <FieldError
                id="confirm-password-error"
                message={passwordForm.formState.errors.confirm_password?.message}
              />
            </div>
          </div>

          <Button type="submit" className={cn(AUTH_BUTTON_PRIMARY, 'w-full')} disabled={isResetting}>
            {isResetting ? (
              <>
                <Icon name="Loader2" className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save new password'
            )}
          </Button>
        </form>
      ) : null}

      <p className="text-center text-sm text-muted-foreground">
        Remembered it?{' '}
        <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </div>
  )
}
